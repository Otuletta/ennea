export class ServerClock {
  #offset: number | null = null;

  learn(serverTime: number): void {
    const offset = serverTime - Date.now();
    this.#offset = this.#offset === null ? offset : Math.max(this.#offset, offset);
  }

  forget(): void {
    this.#offset = null;
  }

  now(): number {
    return Date.now() + (this.#offset ?? 0);
  }
}
