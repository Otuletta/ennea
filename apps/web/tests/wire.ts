import type { Page, WebSocketRoute } from '@playwright/test';

import type { ContestView, RoomEvent, RoomView, ServerMessage } from '@sudoku/model';

const SERVICE_RESTART = 1012;

type Update = Extract<ServerMessage, { type: 'update' }>;

export class Wire {
  readonly #ends = new Set<WebSocketRoute>();
  #page: WebSocketRoute | null = null;
  #latest: (Update & { view: RoomView }) | null = null;
  #isCut = false;
  #isStaged = false;
  isMute = false;

  static async under(page: Page, delay = 0): Promise<Wire> {
    const wire = new Wire();
    await page.routeWebSocket(/\/api\/rooms/, (socket) => wire.#connect(socket, delay));
    await page.reload();
    return wire;
  }

  async cut(): Promise<void> {
    this.#isCut = true;
    await Promise.all([...this.#ends].map((end) => end.close({ code: SERVICE_RESTART })));
    this.#ends.clear();
  }

  mend(): void {
    this.#isCut = false;
    this.isMute = false;
  }

  stage(change: (contest: ContestView) => void, events: RoomEvent[] = []): void {
    const update = structuredClone(this.#latest!);
    if (update.view.stage.type !== 'playing') throw new Error('There is no match to stage');
    change(update.view.stage.contest);
    this.#isStaged = true;
    this.#page!.send(JSON.stringify({ ...update, now: Date.now(), events }));
  }

  #connect(socket: WebSocketRoute, delay: number): void {
    if (this.#isCut) return void socket.close({ code: SERVICE_RESTART });
    const server = socket.connectToServer();
    this.#page = socket;
    this.#ends.add(socket).add(server);
    const pass = (end: WebSocketRoute) => (message: string | Buffer) => {
      if (!this.isMute) setTimeout(() => end.send(message), delay);
    };
    socket.onMessage(pass(server));
    server.onMessage((message) => {
      const update = readUpdate(message);
      if (update && this.#isStaged) return;
      if (update?.view) this.#latest = { ...update, view: update.view };
      pass(socket)(message);
    });
  }
}

function readUpdate(message: string | Buffer): Update | null {
  if (!String(message).startsWith('{')) return null;
  const parsed = JSON.parse(String(message)) as ServerMessage;
  return parsed.type === 'update' ? parsed : null;
}
