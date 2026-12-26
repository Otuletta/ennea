import { randomUUID } from 'node:crypto';

import type { ClientMessage, Command, ServerMessage } from '@sudoku/model';

const PULSE = 15_000;

export class Extra {
  readonly #socket: WebSocket;
  readonly #pulse: ReturnType<typeof setInterval>;

  private constructor(socket: WebSocket) {
    this.#socket = socket;
    this.#pulse = setInterval(() => socket.send('ping'), PULSE);
  }

  static join(origin: string, code: string, name: string): Promise<Extra> {
    const socket = new WebSocket(`${origin.replace(/^http/, 'ws')}/api/rooms?code=${code}`);
    const extra = new Extra(socket);
    return new Promise((resolve, reject) => {
      socket.onerror = () => reject(new Error(`${name} could not get in`));
      socket.onopen = () =>
        extra.#send({ type: 'join', name, token: randomUUID(), previous: null });
      socket.onmessage = ({ data }) => {
        if ((JSON.parse(String(data)) as ServerMessage).type !== 'welcome') return;
        socket.onmessage = null;
        resolve(extra);
      };
    });
  }

  command(command: Command): void {
    this.#send({ type: 'command', command });
  }

  leave(): void {
    clearInterval(this.#pulse);
    this.#socket.close();
  }

  #send(message: ClientMessage): void {
    this.#socket.send(JSON.stringify(message));
  }
}
