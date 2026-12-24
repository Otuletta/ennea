import { router } from '../navigation/router.svelte';

export class Opening {
  isBusy = $state(false);
  hasFailed = $state(false);

  async enter(open: () => Promise<string>): Promise<void> {
    if (this.isBusy) return;
    this.isBusy = true;
    this.hasFailed = false;
    try {
      router.go({ screen: 'room', code: await open() });
    } catch {
      this.hasFailed = true;
    } finally {
      this.isBusy = false;
    }
  }
}
