import { dice, type Bus, type Partials, type Studio } from './studio';
import { KALIMBA, MARIMBA } from './wood';

type Note = readonly [beat: number, midi: number];
type Bar = { chord: readonly number[]; tune: readonly Note[] };

const BEAT = 60 / 72;
const BAR = 4 * BEAT;
const AHEAD = 1.5;
const CHECK = 200;
const FADE = 0.6;
const PHRASE = 8;

const ROOT: Partials = [
  [1, 1, 1.3],
  [2, 0.22, 0.6],
];

const FIRST: readonly Bar[] = [
  {
    chord: [41, 60, 65, 67, 69],
    tune: [
      [0, 84],
      [1.5, 79],
      [2.5, 77],
    ],
  },
  {
    chord: [40, 60, 64, 67, 72],
    tune: [
      [0, 79],
      [1.5, 76],
      [2.5, 72],
    ],
  },
  {
    chord: [38, 60, 62, 65, 69],
    tune: [
      [0, 77],
      [1.5, 81],
      [3, 84],
    ],
  },
  {
    chord: [46, 58, 62, 65, 72],
    tune: [
      [0.5, 82],
      [1.5, 81],
      [2.5, 77],
    ],
  },
  {
    chord: [41, 60, 65, 69, 72],
    tune: [
      [0, 84],
      [1.5, 84],
      [2.5, 81],
    ],
  },
  {
    chord: [45, 60, 64, 67, 72],
    tune: [
      [0, 79],
      [1.5, 81],
      [3, 76],
    ],
  },
  {
    chord: [43, 58, 62, 65, 70],
    tune: [
      [0, 77],
      [1, 74],
      [2, 77],
    ],
  },
  {
    chord: [36, 58, 62, 65, 67],
    tune: [
      [0, 79],
      [1.5, 77],
      [2.5, 74],
    ],
  },
];

const SECOND: readonly Bar[] = [
  {
    chord: [46, 58, 62, 65, 69],
    tune: [
      [0, 86],
      [1, 84],
      [2, 81],
    ],
  },
  {
    chord: [48, 60, 64, 67, 70],
    tune: [
      [0, 79],
      [1.5, 82],
      [3, 81],
    ],
  },
  {
    chord: [45, 60, 64, 67, 69],
    tune: [
      [0.5, 79],
      [2, 76],
    ],
  },
  {
    chord: [38, 57, 60, 65, 69],
    tune: [
      [0, 77],
      [1.5, 81],
    ],
  },
  {
    chord: [43, 58, 62, 65, 69],
    tune: [
      [0, 86],
      [1, 81],
      [2, 77],
      [3, 74],
    ],
  },
  {
    chord: [48, 58, 64, 67, 70],
    tune: [
      [0, 76],
      [1.5, 79],
    ],
  },
  {
    chord: [41, 57, 60, 65, 72],
    tune: [
      [0, 81],
      [1.5, 84],
    ],
  },
  {
    chord: [48, 58, 62, 65, 67],
    tune: [
      [0, 79],
      [2, 79],
    ],
  },
];

const FORM = [FIRST, FIRST, SECOND, FIRST];

const isTuneless = (pass: number) => pass % FORM.length === 3;

const ramp = (value: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));

export class Band {
  readonly #studio: Studio;
  readonly #bus: Bus;
  readonly #progress: () => number;
  readonly #random = dice(7);
  readonly #timer: ReturnType<typeof setInterval>;
  #next: number;
  #count: number;

  constructor(studio: Studio, progress: () => number, phrase: number) {
    this.#studio = studio;
    this.#bus = studio.branch(studio.music);
    this.#progress = progress;
    this.#next = studio.now + 0.25;
    this.#count = phrase * PHRASE;
    this.#timer = setInterval(() => this.#play(), CHECK);
    this.#play();
  }

  stop(): number {
    clearInterval(this.#timer);
    this.#studio.setVolume(this.#bus, 0, FADE);
    setTimeout(() => {
      this.#bus.dry.disconnect();
      this.#bus.send.disconnect();
    }, FADE * 3_000);
    const next = Math.round(this.#count / PHRASE);
    return isTuneless(next) ? next + 1 : next;
  }

  #play(): void {
    const { now } = this.#studio;
    if (this.#next < now) this.#next = now + 0.05;
    while (this.#next < now + AHEAD) {
      this.#playBar(this.#next);
      this.#next += BAR;
      this.#count += 1;
    }
  }

  #playBar(at: number): void {
    const [studio, bus, random] = [this.#studio, this.#bus, this.#random];
    const progress = this.#progress();
    const pass = Math.floor(this.#count / PHRASE);
    const { chord, tune } = FORM[pass % FORM.length]![this.#count % PHRASE]!;
    const [root, ...voices] = chord as [number, ...number[]];

    const mallet = (beat: number, voice: number, force: number) =>
      studio.strike(bus, at + (beat + random() * 0.015) * BEAT, voices[voice]!, {
        partials: MARIMBA,
        gain: force * (0.88 + random() * 0.24),
        length: 1.5,
        pan: -0.25,
        wet: 0.9,
      });

    studio.strike(bus, at, root + (root < 40 ? 12 : 0), {
      partials: ROOT,
      gain: 0.23,
      attack: 0.01,
      wet: 0.3,
    });
    [0, 2, 1, 3].forEach((voice, beat) => mallet(beat, voice, beat === 0 ? 0.16 : 0.115));

    const fuller = 0.095 * ramp(progress, 0.35, 0.6);
    if (fuller > 0) {
      mallet(1.5, 3, fuller);
      mallet(3.5, 2, fuller);
    }

    if (isTuneless(pass)) return;
    const echo = 0.06 * ramp(progress, 0.65, 0.9);
    for (const [beat, midi] of tune) {
      if (pass % 2 === 1 && beat >= 1) continue;
      const sung = { partials: KALIMBA, length: 1.2 };
      studio.strike(bus, at + beat * BEAT, midi, { ...sung, gain: 0.155, pan: 0.2, wet: 1.3 });
      if (echo === 0) continue;
      studio.strike(bus, at + (beat + 0.5) * BEAT, midi - 12, {
        ...sung,
        gain: echo,
        pan: 0.45,
        wet: 1.6,
      });
    }
  }
}
