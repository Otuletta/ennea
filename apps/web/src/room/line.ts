import type { ClientMessage, ServerMessage } from '@sudoku/model';

const HEARTBEAT = 15_000;
const PATIENCE = 5_000;
const LOST = 1006;

type Timer = ReturnType<typeof setTimeout> | undefined;

export interface LineHandlers {
  onOpen: () => void;
  onMessage: (message: ServerMessage) => void;
  onClose: (code: number) => void;
}

export class Line {
  readonly #socket: WebSocket;
  #heartbeat: Timer;
  #deadline: Timer;

  constructor(url: string, { onOpen, onMessage, onClose }: LineHandlers) {
    const socket = new WebSocket(url);
    const giveUp = () => {
      this.hangUp();
      onClose(LOST);
    };
    const expectSignal = () => {
      clearTimeout(this.#deadline);
      this.#deadline = setTimeout(giveUp, PATIENCE);
    };

    this.#socket = socket;
    expectSignal();
    socket.onopen = () => {
      clearTimeout(this.#deadline);
      this.#heartbeat = setInterval(() => {
        socket.send('ping');
        expectSignal();
      }, HEARTBEAT);
      onOpen();
    };
    socket.onmessage = ({ data }) => {
      clearTimeout(this.#deadline);
      if (data !== 'pong') onMessage(JSON.parse(data));
    };
    socket.onclose = ({ code }) => {
      this.hangUp();
      onClose(code);
    };
  }

  get isOpen(): boolean {
    return this.#socket.readyState === WebSocket.OPEN;
  }

  send(message: ClientMessage): void {
    if (this.isOpen) this.#socket.send(JSON.stringify(message));
  }

  hangUp(): void {
    clearTimeout(this.#deadline);
    clearInterval(this.#heartbeat);
    const socket = this.#socket;
    socket.onopen = socket.onmessage = socket.onclose = null;
    socket.close();
  }
}
