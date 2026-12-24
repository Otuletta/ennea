<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { land } from '../../components/transitions';
  import { hasSystemKey } from '../../play/keyboard';
  import type { Replay, Track } from '../../replay/replay.svelte';
  import { clock, text } from '../../text/es';

  const WIDTH = 520;
  const HEIGHT = 78;
  const FLOOR = 60;
  const CLIMB = 42;

  let { replay, mark = null }: { replay: Replay; mark?: number | null } = $props();

  let plot: HTMLElement;

  const time = $derived(clock(Math.floor(replay.at / 1000)));
  const peak = $derived(Math.max(1, ...replay.tracks.map(({ solves }) => solves.length)));
  const across = (at: number) => (at / replay.duration) * WIDTH;

  function curve({ solves }: Track): string {
    const points = solves.map(({ at }, index) => {
      const height = FLOOR - ((index + 1) / peak) * CLIMB;
      return `${across(at).toFixed(1)},${height.toFixed(1)}`;
    });
    const end = FLOOR - (solves.length / peak) * CLIMB;
    return [`0,${FLOOR}`, ...points, `${WIDTH},${end.toFixed(1)}`].join(' ');
  }

  function drag(event: PointerEvent) {
    if (event.type === 'pointerdown') plot.setPointerCapture(event.pointerId);
    if (!plot.hasPointerCapture(event.pointerId)) return;
    const { left, width } = plot.getBoundingClientRect();
    replay.stop();
    replay.seek(((event.clientX - left) / width) * replay.duration);
  }

  function handleKey(event: KeyboardEvent) {
    if (hasSystemKey(event) || event.target instanceof HTMLInputElement) return;
    const command = {
      ArrowLeft: () => replay.step(-1),
      ArrowRight: () => replay.step(1),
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
      {#each replay.track.stalls as stall (stall.at)}
        <line
          class={['stall', { studied: stall === replay.stall }]}
          x1={across(stall.at)}
          x2={across(stall.at + stall.lasted)}
          y1={FLOOR + 6}
          y2={FLOOR + 6}
        />
      {/each}
      {#each replay.tracks as track (track.id)}
        <polyline
          class={{ watched: track === replay.track }}
          points={curve(track)}
          style:stroke={track.tint}
        />
      {/each}
      {#if mark !== null}
        <line class="turning" x1={across(mark)} x2={across(mark)} y1="10" y2={FLOOR} />
      {/if}
    </svg>
    <div class="lens" style:left="{(replay.at / replay.duration) * 100}%"><span>{time}</span></div>
  </div>
</div>

<style>
  .timeline {
    display: flex;
    align-items: center;
    width: calc(684 * var(--u));
    height: calc(78 * var(--u));
    padding: 0 calc(46 * var(--u)) 0 calc(8 * var(--u));
    gap: calc(48 * var(--u));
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
    width: calc(520 * var(--u));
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

  .stall {
    stroke: var(--amber);
    stroke-width: calc(4 * var(--u));
    stroke-linecap: round;
    transition: stroke-width 0.3s var(--bounce);
  }

  .studied {
    stroke-width: calc(9 * var(--u));
  }

  .turning {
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
      padding: 0 calc(48 * var(--u)) 0 calc(10 * var(--u));
      border-radius: calc(40 * var(--u));
    }

    button {
      width: max(44px, calc(60 * var(--u)));
      height: max(44px, calc(60 * var(--u)));
    }

    .plot {
      flex: 1;
      width: auto;
      min-width: 0;
    }

    .lens {
      font-size: max(14px, calc(21 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .timeline {
      gap: calc(18 * var(--u));
      padding-right: calc(28 * var(--u));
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
