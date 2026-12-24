import { CloseCode, type ClientMessage, type ServerMessage } from '@sudoku/model';

const HEARTBEAT = 15_000;
const PATIENCE = 5_000;
const FIRST_RETRY = 250;
const LONGEST_RETRY = 5_000;
const FINAL_CODES = new Set<number>(Object.values(CloseCode));

type Timer = ReturnType<typeof setTimeout> | undefined;

export interface ConnectionHandlers {
  onOpen: () => void;
  onMessage: (message: ServerMessage) => void;
  onDrop: () => void;
  onEnd: (code: number) => void;
}

export class Connection {
  readonly #url: string;
  readonly #handlers: ConnectionHandlers;
  #socket: WebSocket | null = null;
  #retries = 0;
  #retryTimer: Timer;
  #heartbeat: Timer;
  #deadline: Timer;

  constructor(url: string, handlers: ConnectionHandlers) {
    this.#url = url;
    this.#handlers = handlers;
    addEventListener('online', this.#reconnectNow);
    this.#connect();
  }

  send(message: ClientMessage): void {
    if (this.#socket?.readyState === WebSocket.OPEN) this.#socket.send(JSON.stringify(message));
  }

  close(): void {
    removeEventListener('online', this.#reconnectNow);
    clearTimeout(this.#retryTimer);
    this.#abandon();
  }

  #connect(): void {
    const socket = new WebSocket(this.#url);
    this.#socket = socket;
    this.#deadline = setTimeout(this.#lose, PATIENCE);

    socket.onopen = () => {
      clearTimeout(this.#deadline);
      this.#retries = 0;
      this.#heartbeat = setInterval(() => this.#checkPulse(), HEARTBEAT);
      this.#handlers.onOpen();
    };
    socket.onmessage = ({ data }) => {
      clearTimeout(this.#deadline);
      if (data !== 'pong') this.#handlers.onMessage(JSON.parse(data));
    };
    socket.onclose = ({ code }) => {
      if (FINAL_CODES.has(code)) {
        this.close();
        this.#handlers.onEnd(code);
      } else {
        this.#lose();
      }
    };
  }

  #checkPulse(): void {
    this.#socket?.send('ping');
    clearTimeout(this.#deadline);
    this.#deadline = setTimeout(this.#lose, PATIENCE);
  }

  #lose = (): void => {
    this.#abandon();
    this.#handlers.onDrop();
    const delay = Math.min(FIRST_RETRY * 2 ** this.#retries, LONGEST_RETRY);
    this.#retries += 1;
    this.#retryTimer = setTimeout(() => this.#connect(), delay);
  };

  #reconnectNow = (): void => {
    if (this.#socket?.readyState === WebSocket.OPEN) return;
    clearTimeout(this.#retryTimer);
    this.#abandon();
    this.#connect();
  };

  #abandon(): void {
    clearTimeout(this.#deadline);
    clearInterval(this.#heartbeat);
    const socket = this.#socket;
    this.#socket = null;
    if (!socket) return;
    socket.onopen = socket.onmessage = socket.onclose = null;
    socket.close();
  }
}
