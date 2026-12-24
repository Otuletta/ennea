const NOTICE_TIME = 1_800;

export class SharedLink {
  state = $state<'idle' | 'done' | 'failed'>('idle');

  async share(title: string, url: string): Promise<void> {
    if (!navigator.share) return this.copy(url);
    try {
      await navigator.share({ title, url });
    } catch (error) {
      if ((error as DOMException).name !== 'AbortError') await this.copy(url);
    }
  }

  async copy(url: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(url);
      this.state = 'done';
    } catch {
      this.state = 'failed';
    }
    setTimeout(() => (this.state = 'idle'), NOTICE_TIME);
  }
}
