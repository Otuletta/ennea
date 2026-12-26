import { randomUUID } from 'node:crypto';

import { WebSocket, type RawData } from 'ws';

import {
  CloseCode,
  LONGEST_REPORT,
  REPORT_REASONS,
  type ClientMessage,
  type PlayerId,
  type ServerMessage,
} from '@sudoku/model';

const LONGEST_SILENCE = 45_000;
const SERVICE_RESTART = 1012;
const MOST_PENDING = 100;
const TOKEN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export class Connection {
  readonly id = randomUUID();
  readonly closed: Promise<void>;
  readonly #socket: WebSocket;
  #silence: ReturnType<typeof setTimeout> | undefined;
  #pending = 0;
  #receive: (message: ClientMessage) => Promise<void> = async () => undefined;
  #early: ClientMessage[] | null = [];

  player: PlayerId | null = null;
  member: string | null = null;

  constructor(socket: WebSocket) {
    this.#socket = socket;
    this.#awaitSignal();
    socket.on('message', (data, isBinary) => this.#read(data, isBinary));
    socket.on('error', () => socket.terminate());
    this.closed = new Promise((resolve) => {
      socket.once('close', () => {
        clearTimeout(this.#silence);
        resolve();
      });
    });
  }

  get isOpen(): boolean {
    return this.#socket.readyState === WebSocket.OPEN;
  }

  listen(receive: (message: ClientMessage) => Promise<void>): void {
    this.#receive = receive;
    const early = this.#early ?? [];
    this.#early = null;
    early.forEach((message) => this.#accept(message));
  }

  send(message: ServerMessage): void {
    if (this.isOpen) this.#socket.send(JSON.stringify(message));
  }

  expireIn(life: number, notice: number): void {
    const renewal = setTimeout(() => this.send({ type: 'renew' }), life - notice);
    const end = setTimeout(() => this.close(SERVICE_RESTART), life);
    void this.closed.then(() => {
      clearTimeout(renewal);
      clearTimeout(end);
    });
  }

  close(code: number): void {
    this.#socket.close(code);
  }

  #read(data: RawData, isBinary: boolean): void {
    this.#awaitSignal();
    const text = data.toString();
    if (text === 'ping') return this.#socket.send('pong');
    const message = isBinary ? null : parse(text);
    if (!message || this.#pending >= MOST_PENDING) return this.close(CloseCode.invalidMessage);
    this.#pending += 1;
    if (this.#early) this.#early.push(message);
    else this.#accept(message);
  }

  #accept(message: ClientMessage): void {
    void this.#receive(message).finally(() => (this.#pending -= 1));
  }

  #awaitSignal(): void {
    clearTimeout(this.#silence);
    this.#silence = setTimeout(() => this.#socket.terminate(), LONGEST_SILENCE);
  }
}

function parse(text: string): ClientMessage | null {
  try {
    const message = JSON.parse(text) as ClientMessage;
    return isKnown(message) ? message : null;
  } catch {
    return null;
  }
}

function isKnown(message: ClientMessage): boolean {
  switch (message.type) {
    case 'join':
      return (
        typeof message.name === 'string' &&
        TOKEN.test(message.token) &&
        (message.previous === null || TOKEN.test(message.previous))
      );
    case 'command':
      return typeof message.command === 'object';
    case 'chat':
    case 'recap':
      return true;
    case 'meet':
    case 'befriend':
      return Number.isInteger(message.player);
    case 'report':
      return (
        Number.isInteger(message.player) &&
        REPORT_REASONS.includes(message.reason) &&
        typeof message.details === 'string' &&
        message.details.length <= LONGEST_REPORT
      );
    default:
      return false;
  }
}
