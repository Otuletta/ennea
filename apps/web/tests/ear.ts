import type { BrowserContext, Page } from '@playwright/test';

declare global {
  interface Window {
    ear?: AnalyserNode;
  }
}

export async function listenTo(context: BrowserContext): Promise<void> {
  await context.addInitScript(() => {
    const speaker = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'destination')!;
    Object.defineProperty(AudioContext.prototype, 'destination', {
      get(this: AudioContext) {
        if (window.ear) return window.ear;
        const hush = this.createGain();
        hush.gain.value = 0;
        hush.connect(speaker.get!.call(this) as AudioNode);
        window.ear = this.createAnalyser();
        window.ear.fftSize = 32_768;
        window.ear.connect(hush);
        return window.ear;
      },
    });
  });
}

export function loudness(page: Page): Promise<number> {
  return page.evaluate(() => {
    if (window.ear?.context.state !== 'running') return 0;
    const samples = new Float32Array(window.ear.fftSize);
    window.ear.getFloatTimeDomainData(samples);
    return Math.max(...samples.map(Math.abs));
  });
}
