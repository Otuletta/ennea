import { router } from '../navigation/router.svelte';

export class Opening {
  readonly #screen: 'room' | 'challenge';

  isBusy = $state(false);
  hasFailed = $state(false);

  constructor(screen: 'room' | 'challenge' = 'room') {
    this.#screen = screen;
  }

  async enter(open: () => Promise<string>): Promise<void> {
    if (this.isBusy) return;
    this.isBusy = true;
    this.hasFailed = false;
    try {
      router.go({ screen: this.#screen, code: await open() });
    } catch {
      this.hasFailed = true;
    } finally {
      this.isBusy = false;
    }
  }
}
