import { DurableObject } from 'cloudflare:workers';

import {
  CloseCode,
  type ClientMessage,
  type PlayerId,
  type ServerMessage,
  type Settings,
} from '@sudoku/model';

import { Room, type Outcome } from './engine';
import { Seats, type SavedSeats } from './seats';

const SECOND = 1000;
const GRACE = 5 * SECOND;
const LONGEST_IDLE = 30 * 60 * SECOND;
const LONGEST_MESSAGE = 4096;

interface Connection {
  player: PlayerId;
}

export class RoomServer extends DurableObject {
  #room: Room | null;
  #seats: Seats;
  #absences: Map<PlayerId, number>;

  constructor(ctx: DurableObjectState, env: Cloudflare.Env) {
    super(ctx, env);
    const { kv } = ctx.storage;
    const saved = kv.get<string>('room');
    this.#room = saved ? Room.restore(saved) : null;
    this.#seats = new Seats(kv.get<SavedSeats>('seats'));
    this.#absences = kv.get<Map<PlayerId, number>>('absences') ?? new Map();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async open(settings: Settings): Promise<'opened' | 'taken' | 'invalid'> {
    if (this.#room) return 'taken';
    try {
      this.#room = Room.open(settings);
    } catch {
      return 'invalid';
    }
    this.#saveRoom();
    await this.#scheduleCheck();
    return 'opened';
  }

  override fetch(): Response {
    const { 0: client, 1: server } = new WebSocketPair();
    if (this.#room) {
      this.ctx.acceptWebSocket(server);
    } else {
      server.accept();
      server.close(CloseCode.roomNotFound);
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  override async webSocketMessage(socket: WebSocket, data: string | ArrayBuffer): Promise<void> {
    if (!this.#room) return socket.close(CloseCode.roomNotFound);
    try {
      if (typeof data !== 'string' || data.length > LONGEST_MESSAGE) throw new TypeError();
      this.#receive(socket, this.#room, JSON.parse(data));
    } catch (error) {
      console.error(error);
      socket.close(CloseCode.invalidMessage);
    }
  }

  override async webSocketClose(socket: WebSocket): Promise<void> {
    const player = playerOn(socket);
    if (this.#room && player !== null && !this.#isConnected(player, socket)) {
      this.#absences.set(player, Date.now());
      this.#saveAbsences();
    }
    await this.#scheduleCheck(socket);
  }

  override async alarm(): Promise<void> {
    if (!this.#room) return;
    const now = Date.now();
    const lastSeen = this.ctx.storage.kv.get<number>('lastSeen') ?? now;

    if (this.#sockets().length === 0 && now >= lastSeen + LONGEST_IDLE) {
      this.#room = null;
      await this.ctx.storage.deleteAll();
      return;
    }
    for (const [player, since] of this.#absences) {
      if (now < since + GRACE) continue;
      this.#absences.delete(player);
      if (!this.#isConnected(player)) this.#publish(this.#room.disconnect(player));
    }
    this.#saveAbsences();
    await this.#scheduleCheck();
  }

  #receive(socket: WebSocket, room: Room, message: ClientMessage): void {
    if (message.type === 'join') return this.#join(socket, room, message);

    const player = playerOn(socket);
    if (player === null) throw new TypeError();
    if (message.type === 'recap') {
      return send(socket, { type: 'recap', recap: room.recap() });
    }

    const outcome = room.handle(player, message.command);
    if (outcome.type === 'rejected') return refuse(socket, outcome);
    this.#publish(outcome);
    if (message.command.type === 'leave') this.#dismiss(player);
  }

  #join(
    socket: WebSocket,
    room: Room,
    { name, token, previous }: ClientMessage & { type: 'join' },
  ): void {
    const player = this.#seats.claim(token, previous, (seat) => !this.#isConnected(seat));
    const outcome = room.join(player, name);
    if (outcome.type === 'rejected') {
      this.#seats.release(player);
      return refuse(socket, outcome);
    }

    for (const other of this.#sockets()) {
      if (other !== socket && playerOn(other) === player) other.close(CloseCode.seatTaken);
    }
    socket.serializeAttachment({ player } satisfies Connection);
    this.#absences.delete(player);
    this.#saveAbsences();
    this.#saveSeats();
    send(socket, { type: 'welcome', you: player, now: Date.now() });
    this.#publish(outcome);
  }

  #dismiss(player: PlayerId): void {
    this.#seats.release(player);
    this.#saveSeats();
    for (const socket of this.#sockets()) {
      if (playerOn(socket) !== player) continue;
      socket.serializeAttachment(null);
      socket.close(CloseCode.left);
    }
  }

  #publish(outcome: Outcome): void {
    if (outcome.type === 'rejected') return;
    const now = Date.now();
    const deliveries = new Map(outcome.deliveries.map((delivery) => [delivery.to, delivery]));

    for (const socket of this.#sockets()) {
      const delivery = deliveries.get(playerOn(socket) ?? 0);
      if (!delivery) continue;
      send(socket, { type: 'update', events: delivery.events, view: delivery.view, now });
    }
    const isFleeting = outcome.deliveries.some(({ view }) => view === null);
    if (!isFleeting) this.#saveRoom();
  }

  #sockets(): WebSocket[] {
    return this.ctx.getWebSockets().filter(({ readyState }) => readyState === WebSocket.OPEN);
  }

  #isConnected(player: PlayerId, except?: WebSocket): boolean {
    return this.#sockets().some((socket) => socket !== except && playerOn(socket) === player);
  }

  async #scheduleCheck(closing?: WebSocket): Promise<void> {
    const deadlines = [...this.#absences.values()].map((since) => since + GRACE);
    const isEmpty = this.#sockets().every((socket) => socket === closing);
    if (isEmpty) {
      const now = Date.now();
      this.ctx.storage.kv.put('lastSeen', now);
      deadlines.push(now + LONGEST_IDLE);
    }
    if (deadlines.length > 0) await this.ctx.storage.setAlarm(Math.min(...deadlines));
  }

  #saveRoom(): void {
    if (this.#room) this.ctx.storage.kv.put('room', this.#room.save());
  }

  #saveSeats(): void {
    this.ctx.storage.kv.put('seats', this.#seats.save());
  }

  #saveAbsences(): void {
    this.ctx.storage.kv.put('absences', this.#absences);
  }
}

function playerOn(socket: WebSocket): PlayerId | null {
  const connection = socket.deserializeAttachment() as Connection | null;
  return connection?.player ?? null;
}

function send(socket: WebSocket, message: ServerMessage): void {
  socket.send(JSON.stringify(message));
}

function refuse(socket: WebSocket, { rejection }: Outcome & { type: 'rejected' }): void {
  send(socket, { type: 'rejected', rejection, now: Date.now() });
}
