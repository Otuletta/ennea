const NOTICE_TIME = 1_800;

export class Sharing {
  state = $state<'idle' | 'done' | 'failed'>('idle');

  async share(shared: ShareData): Promise<void> {
    const copied = shared.url ?? shared.text ?? '';
    if (!navigator.share) return this.copy(copied);
    try {
      await navigator.share(shared);
    } catch (error) {
      if ((error as DOMException).name !== 'AbortError') await this.copy(copied);
    }
  }

  async copy(copied: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(copied);
      this.state = 'done';
    } catch {
      this.state = 'failed';
    }
    setTimeout(() => (this.state = 'idle'), NOTICE_TIME);
  }
}
