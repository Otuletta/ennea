import { CloseCode, type ClientMessage, type ServerMessage } from '@sudoku/model';

import { Line } from './line';

const FIRST_RETRY = 250;
const LONGEST_RETRY = 5_000;
const FINAL_CODES = new Set<number>(Object.values(CloseCode));

export interface ConnectionHandlers {
  greeting: () => ClientMessage;
  onMessage: (message: ServerMessage) => void;
  onDrop: () => void;
  onEnd: (code: number) => void;
}

export class Connection {
  readonly #url: string;
  readonly #handlers: ConnectionHandlers;
  readonly #lines = new Set<Line>();
  #current: Line | null = null;
  #successor: Line | null = null;
  #retries = 0;
  #retryTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(url: string, handlers: ConnectionHandlers) {
    this.#url = url;
    this.#handlers = handlers;
    addEventListener('online', this.#reconnectNow);
    this.#current = this.#dial();
  }

  send(message: ClientMessage): void {
    const line = this.#successor?.isOpen ? this.#successor : this.#current;
    line?.send(message);
  }

  close(): void {
    removeEventListener('online', this.#reconnectNow);
    clearTimeout(this.#retryTimer);
    this.#hangUp();
  }

  #dial(): Line {
    const line: Line = new Line(this.#url, {
      onOpen: () => line.send(this.#handlers.greeting()),
      onMessage: (message) => this.#receive(line, message),
      onClose: (code) => this.#lose(line, code),
    });
    this.#lines.add(line);
    return line;
  }

  #receive(line: Line, message: ServerMessage): void {
    this.#retries = 0;
    if (line === this.#successor) {
      this.#current = line;
      this.#successor = null;
    }
    if (message.type !== 'renew') this.#handlers.onMessage(message);
    else if (line === this.#current) this.#successor ??= this.#dial();
  }

  #lose(line: Line, code: number): void {
    this.#lines.delete(line);
    if (line === this.#successor) this.#successor = null;
    if (line !== this.#current) return;

    if (FINAL_CODES.has(code)) {
      this.close();
      this.#handlers.onEnd(code);
      return;
    }
    this.#current = this.#successor;
    this.#successor = null;
    this.#handlers.onDrop();
    if (this.#current) return;

    const delay = Math.min(FIRST_RETRY * 2 ** this.#retries, LONGEST_RETRY);
    this.#retries += 1;
    this.#retryTimer = setTimeout(() => (this.#current = this.#dial()), delay);
  }

  #reconnectNow = (): void => {
    if (this.#current?.isOpen) return;
    clearTimeout(this.#retryTimer);
    this.#hangUp();
    this.#current = this.#dial();
  };

  #hangUp(): void {
    this.#lines.forEach((line) => line.hangUp());
    this.#lines.clear();
    this.#current = null;
    this.#successor = null;
  }
}
