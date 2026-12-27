export type Partials = readonly (readonly [ratio: number, share: number, seconds: number])[];

export interface Bus {
  dry: GainNode;
  send: GainNode;
}

export interface Spot {
  pan?: number;
  wet?: number;
}

interface Strike extends Spot {
  partials: Partials;
  gain: number;
  attack?: number;
  length?: number;
}

interface Pad extends Spot {
  gain: number;
  cutoff: number;
}

interface Hiss extends Spot {
  from: number;
  to?: number;
  gain: number;
  type?: BiquadFilterType;
  q?: number;
  attack?: number;
  toPan?: number;
}

interface Sweep extends Spot {
  from: number;
  to: number;
  gain: number;
  type?: OscillatorType;
  attack?: number;
}

const OPEN = 19_000;
const VEILED = 340;
const SILENCE = 0.00001;
const HIGHEST = 15_000;
const ROOM = { seconds: 2.1, brightness: 0.4, wet: 0.32 };

const pitchOf = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export function dice(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export class Studio {
  readonly #context: BaseAudioContext;
  readonly #veils: BiquadFilterNode[];
  readonly #noise: AudioBuffer;
  readonly music: Bus;
  readonly effects: Bus;

  constructor(context: BaseAudioContext) {
    this.#context = context;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -7;
    limiter.knee.value = 7;
    limiter.ratio.value = 9;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.2;
    limiter.connect(context.destination);

    const level = this.#gain(0.92);
    level.connect(limiter);
    const echo = context.createConvolver();
    echo.buffer = this.#room();
    echo.connect(level);

    this.#veils = [level, echo].map((output) => {
      const veil = context.createBiquadFilter();
      veil.type = 'lowpass';
      veil.Q.value = 0.4;
      veil.frequency.value = OPEN;
      veil.connect(output);
      return veil;
    });
    this.music = this.#bus(this.#veils[0]!, this.#veils[1]!);
    this.effects = this.#bus(level, echo);
    this.#noise = this.#static();
  }

  get now(): number {
    return this.#context.currentTime;
  }

  branch(bus: Bus): Bus {
    return this.#bus(bus.dry, bus.send);
  }

  setVolume(bus: Bus, volume: number, seconds = 0.08): void {
    for (const { gain } of [bus.dry, bus.send]) {
      gain.setTargetAtTime(volume, this.now, seconds / 3);
    }
  }

  veil(isVeiled: boolean): void {
    for (const { frequency } of this.#veils) {
      frequency.setTargetAtTime(isVeiled ? VEILED : OPEN, this.now, isVeiled ? 0.12 : 0.5);
    }
  }

  strike(
    bus: Bus,
    at: number,
    midi: number,
    { partials, gain, attack = 0.002, length = 1, ...spot }: Strike,
  ): void {
    const out = this.#place(bus, spot);
    const base = pitchOf(midi);
    const lasting = (440 / base) ** 0.35 * length;
    for (const [ratio, share, seconds] of partials) {
      if (base * ratio > HIGHEST) continue;
      const source = this.#context.createOscillator();
      source.frequency.value = base * ratio;
      this.#shape(source, out, at, gain * share, attack, seconds * lasting);
    }
  }

  pad(bus: Bus, at: number, notes: number[], seconds: number, { gain, cutoff, wet }: Pad): void {
    notes.forEach((midi, index) => {
      const pan = notes.length > 1 ? (index / (notes.length - 1) - 0.5) * 0.9 : 0;
      const tone = this.#context.createBiquadFilter();
      tone.type = 'lowpass';
      tone.Q.value = 0.3;
      tone.frequency.setValueAtTime(cutoff * 0.45, at);
      tone.frequency.linearRampToValueAtTime(cutoff, at + seconds * 0.55);
      tone.frequency.linearRampToValueAtTime(cutoff * 0.5, at + seconds * 1.35);
      const swell = this.#gain(0);
      const loudest = gain / Math.sqrt(notes.length);
      swell.gain.setValueAtTime(0, at);
      swell.gain.linearRampToValueAtTime(loudest, at + seconds * (0.3 + index * 0.06));
      swell.gain.setValueAtTime(loudest, at + seconds * 0.8);
      swell.gain.linearRampToValueAtTime(0, at + seconds * 1.4);
      tone.connect(swell).connect(this.#place(bus, { pan, wet }));
      for (const detune of [-7, 7]) {
        const source = this.#context.createOscillator();
        source.type = 'triangle';
        source.frequency.value = pitchOf(midi);
        source.detune.value = detune;
        source.connect(tone);
        source.start(at);
        source.stop(at + seconds * 1.4 + 0.05);
      }
    });
  }

  hiss(
    bus: Bus,
    at: number,
    seconds: number,
    { from, to = from, gain, type = 'bandpass', q = 0.8, attack = 0.004, toPan, ...spot }: Hiss,
  ): void {
    const source = this.#context.createBufferSource();
    source.buffer = this.#noise;
    source.loop = true;
    const filter = this.#context.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + seconds);
    source.connect(filter);
    const out = this.#place(bus, spot);
    if (toPan !== undefined) {
      out.pan.setValueAtTime(spot.pan ?? 0, at);
      out.pan.linearRampToValueAtTime(toPan, at + seconds);
    }
    this.#shape(source, out, at, gain, attack, seconds, filter, (at * 7.3) % 1.9);
  }

  sweep(
    bus: Bus,
    at: number,
    seconds: number,
    { from, to, gain, type = 'sine', attack = 0.004, ...spot }: Sweep,
  ): void {
    const source = this.#context.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(from, at);
    source.frequency.exponentialRampToValueAtTime(to, at + seconds * 0.85);
    this.#shape(source, this.#place(bus, spot), at, gain, attack, seconds);
  }

  #shape(
    source: OscillatorNode | AudioBufferSourceNode,
    out: AudioNode,
    at: number,
    gain: number,
    attack: number,
    seconds: number,
    last: AudioNode = source,
    offset = 0,
  ): void {
    const shape = this.#gain(0);
    shape.gain.setValueAtTime(SILENCE, at);
    shape.gain.exponentialRampToValueAtTime(Math.max(gain, SILENCE * 2), at + attack);
    shape.gain.exponentialRampToValueAtTime(SILENCE, at + Math.max(seconds, attack + 0.01));
    last.connect(shape).connect(out);
    if ('buffer' in source) source.start(at, offset);
    else source.start(at);
    source.stop(at + seconds + 0.05);
  }

  #place(bus: Bus, { pan = 0, wet = 1 }: Spot): StereoPannerNode {
    const panner = this.#context.createStereoPanner();
    panner.pan.value = Math.min(1, Math.max(-1, pan));
    panner.connect(bus.dry);
    if (wet > 0) panner.connect(this.#gain(ROOM.wet * wet)).connect(bus.send);
    return panner;
  }

  #bus(output: AudioNode, echo: AudioNode): Bus {
    const [dry, send] = [this.#gain(1), this.#gain(1)];
    dry.connect(output);
    send.connect(echo);
    return { dry, send };
  }

  #gain(value: number): GainNode {
    const node = this.#context.createGain();
    node.gain.value = value;
    return node;
  }

  #static(): AudioBuffer {
    const { sampleRate } = this.#context;
    const buffer = this.#context.createBuffer(1, sampleRate * 2, sampleRate);
    const random = dice(9);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) samples[index] = random() * 2 - 1;
    return buffer;
  }

  #room(): AudioBuffer {
    const { sampleRate } = this.#context;
    const length = Math.round(sampleRate * ROOM.seconds);
    const buffer = this.#context.createBuffer(2, length, sampleRate);
    const random = dice(3);
    for (const channel of [0, 1]) {
      const samples = buffer.getChannelData(channel);
      let smooth = 0;
      for (let index = 0; index < length; index += 1) {
        const left = 1 - index / length;
        const openness = ROOM.brightness * left ** 1.6 + 0.04;
        smooth += openness * (random() * 2 - 1 - smooth);
        samples[index] = smooth * Math.min(1, index / (sampleRate * 0.012)) * left ** 2.6;
      }
    }
    return buffer;
  }
}
