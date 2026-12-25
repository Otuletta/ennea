import type { Page, WebSocketRoute } from '@playwright/test';

const SERVICE_RESTART = 1012;

export class Wire {
  readonly #ends = new Set<WebSocketRoute>();
  #isCut = false;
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

  #connect(socket: WebSocketRoute, delay: number): void {
    if (this.#isCut) return void socket.close({ code: SERVICE_RESTART });
    const server = socket.connectToServer();
    this.#ends.add(socket).add(server);
    const pass = (end: WebSocketRoute) => (message: string | Buffer) => {
      if (!this.isMute) setTimeout(() => end.send(message), delay);
    };
    socket.onMessage(pass(server));
    server.onMessage(pass(socket));
  }
}
