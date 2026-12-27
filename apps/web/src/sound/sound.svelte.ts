import { untrack } from 'svelte';

import { Preference } from '../storage/preference.svelte';
import { Band } from './band';
import { EFFECTS, type Detail, type Effect } from './effects';
import { Studio, type Bus } from './studio';

declare global {
  interface Navigator {
    readonly audioSession?: { type: 'auto' | 'ambient' };
  }
}

type Performance<Name extends Effect> =
  undefined extends Detail<Name>
    ? [detail?: Detail<Name>, after?: number]
    : [detail: Detail<Name>, after?: number];

export const VOLUME_STEP = 5;

const VOLUMES = Array.from({ length: 100 / VOLUME_STEP + 1 }, (_, step) => step * VOLUME_STEP);
const USUAL = 75;
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const;
const SOON = 0.01;
const WAKING = 500;
const SETTLED = 1_800;
const FADE = 150;

class Sound {
  readonly #music = new Preference('sudoku.music', VOLUMES, USUAL);
  readonly #effects = new Preference('sudoku.effects', VOLUMES, USUAL);
  readonly #muted = new Preference('sudoku.muted', [false, true], false);
  #context: AudioContext | null = null;
  #studio: Studio | null = null;
  #band: Band | null = null;
  #progress: (() => number) | null = null;
  #phrase = 0;
  #isVeiled = false;
  #wokenAt = -WAKING;

  get isMuted(): boolean {
    return this.#muted.current;
  }

  set isMuted(isMuted: boolean) {
    this.#muted.current = isMuted;
    this.#arrange();
  }

  get music(): number {
    return this.#music.current;
  }

  set music(volume: number) {
    this.#music.current = volume;
    this.isMuted = false;
  }

  get effects(): number {
    return this.#effects.current;
  }

  set effects(volume: number) {
    this.#effects.current = volume;
    this.isMuted = false;
  }

  start(): void {
    if (!('AudioContext' in globalThis)) return;
    const arrange = () => this.#arrange();
    for (const gesture of GESTURES) addEventListener(gesture, arrange, { capture: true });
    document.addEventListener('visibilitychange', arrange);
    setTimeout(() => this.#isAudible && this.#prepare(), SETTLED);
  }

  play<Name extends Effect>(name: Name, ...[detail, after = 0]: Performance<Name>): void {
    untrack(() => {
      if (!this.#studio || !this.#isAwake || !this.#isAudible || this.effects === 0) return;
      const perform = EFFECTS[name] as (studio: Studio, at: number, detail: unknown) => void;
      perform(this.#studio, this.#studio.now + SOON + after, detail);
    });
  }

  accompany(progress: () => number): () => void {
    this.#progress = progress;
    this.#arrange();
    return () => {
      if (this.#progress !== progress) return;
      this.#progress = null;
      this.#arrange();
    };
  }

  veil(isVeiled: boolean): void {
    this.#isVeiled = isVeiled;
    this.#studio?.veil(isVeiled);
  }

  get #isAudible(): boolean {
    return !this.isMuted && !document.hidden;
  }

  get #isAwake(): boolean {
    return this.#context?.state === 'running' || performance.now() - this.#wokenAt < WAKING;
  }

  #arrange(): void {
    untrack(() => {
      if (this.#isAudible) this.#wake();
      const [context, studio] = [this.#context, this.#studio];
      if (!context || !studio) return;
      this.#setVolume(studio.music, this.music);
      this.#setVolume(studio.effects, this.effects);
      if (!this.#isAudible) setTimeout(() => !this.#isAudible && void context.suspend(), FADE);

      const isHeard = this.#isAudible && context.state === 'running' && this.music > 0;
      if (isHeard && this.#progress) {
        this.#band ??= new Band(studio, () => this.#progress?.() ?? 0, this.#phrase);
      } else if (this.#band) {
        this.#phrase = this.#band.stop();
        this.#band = null;
      }
    });
  }

  #setVolume(bus: Bus, volume: number): void {
    this.#studio?.setVolume(bus, this.#isAudible ? (volume / 100) ** 1.6 * 1.5 : 0);
  }

  #wake(): void {
    if (this.#context?.state === 'running') return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    this.#wokenAt = performance.now();
    this.#prepare()
      .resume()
      .catch(() => undefined);
  }

  #prepare(): AudioContext {
    if (this.#context) return this.#context;
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    const context = new AudioContext({ latencyHint: 'interactive' });
    this.#studio = new Studio(context);
    this.#studio.veil(this.#isVeiled);
    this.#context = context;
    context.addEventListener('statechange', () => {
      if (context.state === 'running') this.#arrange();
    });
    return context;
  }
}

export const sound = new Sound();
