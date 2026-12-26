<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { land } from '../../components/transitions';
  import { hasSystemKey } from '../../play/keyboard';
  import type { Replay } from '../../replay/replay.svelte';
  import { stepsOf, type Track } from '../../replay/track';
  import { clock, text } from '../../text/es';

  const WIDTH = 520;
  const HEIGHT = 78;
  const FLOOR = 60;
  const CLIMB = 42;
  const MARKS = FLOOR + 6;
  const REACH = 12;

  let { replay }: { replay: Replay } = $props();

  let plot: HTMLElement;

  const time = $derived(clock(Math.floor(replay.at / 1000)));
  const peak = $derived(
    Math.max(1, ...replay.tracks.flatMap((track) => stepsOf(track).map(({ count }) => count))),
  );
  const across = (at: number) => (at / replay.duration) * WIDTH;
  const marks = $derived(
    replay.moments.map((moment) => ({
      moment,
      start: across(moment.at),
      end: across(moment.kind === 'stall' ? moment.at + moment.lasted : moment.at),
    })),
  );

  function curve(track: Track): string {
    const steps = stepsOf(track);
    const heightAt = (count: number) => (FLOOR - (count / peak) * CLIMB).toFixed(1);
    const points = steps.map(({ at, count }) => `${across(at).toFixed(1)},${heightAt(count)}`);
    const end = heightAt(steps.at(-1)?.count ?? 0);
    return [`0,${FLOOR}`, ...points, `${WIDTH},${end}`].join(' ');
  }

  function drag(event: PointerEvent) {
    if (event.type === 'pointerdown') plot.setPointerCapture(event.pointerId);
    if (!plot.hasPointerCapture(event.pointerId)) return;
    const { left, width } = plot.getBoundingClientRect();
    const reached = replay.moments.find(({ at }) => {
      return Math.abs(left + (at / replay.duration) * width - event.clientX) < REACH;
    });
    if (reached && event.type === 'pointerdown') {
      replay.visit(reached);
      return;
    }
    replay.stop();
    replay.seek(((event.clientX - left) / width) * replay.duration);
  }

  function handleKey(event: KeyboardEvent) {
    if (hasSystemKey(event) || event.target instanceof HTMLInputElement) return;
    const command = {
      ArrowLeft: () => replay.step(-1),
      ArrowRight: () => replay.step(1),
      ArrowUp: () => replay.accelerate(1),
      ArrowDown: () => replay.accelerate(-1),
      Home: () => replay.seek(0),
      End: () => replay.seek(replay.duration),
      Space: () => replay.toggle(),
    }[event.code];
    if (!command || (event.code === 'Space' && event.target instanceof HTMLButtonElement)) return;
    event.preventDefault();
    command();
  }

  $effect(() => () => replay.stop());
</script>

<svelte:window onkeydown={handleKey} />

<div class="timeline" in:land>
  <button
    aria-label={replay.running ? text.pauseReplay : text.playReplay}
    title={replay.running ? text.pauseReplay : text.playReplay}
    onclick={() => replay.toggle()}
  >
    <Icon name={replay.running ? 'pause' : 'play'} />
  </button>

  <div
    bind:this={plot}
    class="plot"
    role="slider"
    tabindex="0"
    aria-label={text.timeline}
    aria-valuemin={0}
    aria-valuemax={Math.round(replay.duration / 1000)}
    aria-valuenow={Math.round(replay.at / 1000)}
    aria-valuetext={time}
    onpointerdown={drag}
    onpointermove={drag}
  >
    <svg viewBox="0 0 {WIDTH} {HEIGHT}" preserveAspectRatio="none" aria-hidden="true">
      {#each replay.tracks as track (track.id)}
        <polyline
          class={{ watched: track === replay.track }}
          points={curve(track)}
          style:stroke={track.tint}
        />
      {/each}
      {#each marks as { moment, start, end } (moment)}
        {#if moment.kind === 'turn'}
          <line class="guide" x1={start} x2={start} y1="10" y2={MARKS} />
        {/if}
        <line
          class={['mark', moment.kind, { current: moment === replay.moment }]}
          x1={start}
          x2={end}
          y1={MARKS}
          y2={MARKS}
        />
      {/each}
    </svg>
    <div class="lens" style:left="{(replay.at / replay.duration) * 100}%"><span>{time}</span></div>
  </div>

  <button
    class="speed"
    aria-label={text.speed(replay.speed)}
    title={text.speed(replay.speed)}
    onclick={() => replay.changeSpeed()}
  >
    ×{replay.speed}
  </button>
</div>

<style>
  .timeline {
    display: flex;
    align-items: center;
    width: calc(684 * var(--u));
    height: calc(78 * var(--u));
    padding: 0 calc(8 * var(--u));
    gap: calc(50 * var(--u));
    border-radius: calc(48 * var(--u));
    background: var(--slab);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair);
  }

  button {
    display: grid;
    flex: none;
    place-items: center;
    width: calc(62 * var(--u));
    height: calc(62 * var(--u));
    border-radius: 50%;
    background: var(--chip);
    transition: transform 0.28s var(--bounce);
  }

  @media (hover: hover) {
    button:hover {
      transform: scale(1.06);
    }
  }

  .plot {
    position: relative;
    flex: 1;
    min-width: 0;
    height: 100%;
    cursor: pointer;
    touch-action: none;
  }

  .plot:focus-visible {
    outline: none;
  }

  .plot:focus-visible .lens {
    outline: 2px solid var(--ink);
    outline-offset: 3px;
  }

  svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  :is(polyline, line) {
    vector-effect: non-scaling-stroke;
  }

  polyline {
    fill: none;
    stroke-width: calc(2 * var(--u));
    stroke-linejoin: round;
    stroke-linecap: round;
    opacity: 0.6;
  }

  .watched {
    stroke-width: calc(3 * var(--u));
    opacity: 1;
  }

  .speed {
    font-size: max(14px, calc(20 * var(--u)));
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }

  .mark {
    stroke: var(--ink);
    stroke-width: calc(8 * var(--u));
    stroke-linecap: round;
    transition: stroke-width 0.3s var(--bounce);
  }

  .mark.stall {
    stroke: var(--amber);
    stroke-width: calc(5 * var(--u));
  }

  .mark.current {
    stroke-width: calc(12 * var(--u));
  }

  .guide {
    stroke: var(--ink);
    stroke-width: calc(1.5 * var(--u));
    stroke-dasharray: calc(2 * var(--u)) calc(5 * var(--u));
    stroke-linecap: round;
  }

  .lens {
    position: absolute;
    top: calc(12 * var(--u));
    display: grid;
    place-items: center;
    min-width: calc(76 * var(--u));
    height: calc(54 * var(--u));
    padding: 0 calc(14 * var(--u));
    border-radius: calc(30 * var(--u));
    background: var(--lens);
    color: var(--lens-ink);
    font-size: calc(21 * var(--u));
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    pointer-events: none;
    translate: -50%;
  }

  :global([data-layout~='phone']) {
    .timeline {
      gap: calc(42 * var(--u));
      width: auto;
      height: calc(80 * var(--u));
      padding: 0 calc(10 * var(--u));
      border-radius: calc(40 * var(--u));
    }

    button {
      width: max(44px, calc(60 * var(--u)));
      height: max(44px, calc(60 * var(--u)));
    }

    .lens {
      font-size: max(14px, calc(21 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .timeline {
      gap: calc(18 * var(--u));
    }

    .lens {
      width: calc(8 * var(--u));
      min-width: 0;
      padding: 0;
      color: var(--ink);
    }

    span {
      position: absolute;
      bottom: calc(100% + 16 * var(--u));
    }
  }
</style>
