<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { hasSystemKey } from '../../play/keyboard';
  import type { Moment } from '../../replay/moments';
  import type { Replay } from '../../replay/replay.svelte';
  import { clock, text } from '../../text';

  const NARROWEST = 3;

  let { replay, nameOf }: { replay: Replay; nameOf?: (moment: Moment) => string } = $props();

  let rail: HTMLElement;

  const time = $derived(clock(Math.floor(replay.at / 1000)));
  const across = (at: number) => (at / replay.duration) * 100;

  function spanOf({ at, lasted }: Moment): string {
    const left = Math.min(across(at), 100 - NARROWEST);
    const width = Math.min(Math.max(across(lasted), NARROWEST), 100 - left);
    return `left: ${left}%; width: ${width}%`;
  }

  function drag(event: PointerEvent) {
    if (event.type === 'pointerdown') rail.setPointerCapture(event.pointerId);
    if (!rail.hasPointerCapture(event.pointerId)) return;
    const { left, width } = rail.getBoundingClientRect();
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

<div class="timeline" role="group" aria-label={text.timeline}>
  <button
    class="play"
    aria-label={replay.running ? text.pauseReplay : text.playReplay}
    onclick={() => replay.toggle()}
  >
    <Icon name={replay.running ? 'pause' : 'playing'} size={42} />
  </button>
  <div class="way">
    <div
      bind:this={rail}
      class="rail"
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
      <i class="past" style:width="{across(replay.at)}%"></i>
      {#if !nameOf}
        {#each replay.moments as moment (moment)}<i class="reach" style={spanOf(moment)}></i>{/each}
      {/if}
      <span style:left="{across(replay.at)}%"></span>
    </div>
    {#if nameOf}
      {#each replay.moments as moment (moment)}
        <button
          class="moment"
          style={spanOf(moment)}
          aria-label={nameOf(moment)}
          title={nameOf(moment)}
          aria-current={moment === replay.moment ? 'step' : undefined}
          onclick={() => replay.visit(moment)}
        ></button>
      {/each}
    {/if}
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
    --play: calc(84 * var(--u));
    --speed: max(44px, calc(60 * var(--u)));
    --knob: calc(30 * var(--u));
    --thick: calc(8 * var(--u));

    display: flex;
    align-items: center;
    gap: calc(26 * var(--u));
    height: calc(120 * var(--u));
    padding: 0 calc(20 * var(--u));
  }

  .play,
  .speed {
    display: grid;
    flex: none;
    place-items: center;
    border-radius: 50%;
    transition: scale 0.28s var(--bounce);
  }

  .play {
    width: var(--play);
    height: var(--play);
    background: var(--fill);
    color: var(--on);
  }

  .play > :global(svg) {
    width: 50%;
    height: 50%;
  }

  .speed {
    width: var(--speed);
    height: var(--speed);
    background: var(--chip);
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .way {
    position: relative;
    flex: 1;
    min-width: 0;
    height: max(44px, calc(60 * var(--u)));
  }

  .rail {
    position: absolute;
    inset: 0;
    cursor: pointer;
    outline: none;
    touch-action: none;
  }

  .rail::before,
  i {
    content: '';
    position: absolute;
    top: calc(50% - var(--thick) / 2);
    height: var(--thick);
    border-radius: 9px;
  }

  .rail::before {
    right: 0;
    left: 0;
    background: var(--rule);
  }

  .past {
    left: 0;
    background: var(--blue-1);
  }

  .reach {
    background: var(--accent);
  }

  span {
    position: absolute;
    z-index: 2;
    top: 50%;
    width: var(--knob);
    height: var(--knob);
    border-radius: 50%;
    background: var(--ink);
    translate: -50% -50%;
    pointer-events: none;
  }

  .rail:focus-visible span {
    outline: 2px solid var(--ink);
    outline-offset: 3px;
  }

  .moment {
    position: absolute;
    top: 15%;
    bottom: 15%;
    min-width: calc(16 * var(--u));
  }

  .moment::before {
    content: '';
    position: absolute;
    inset: calc(50% - var(--thick) / 2) 0;
    border-radius: 9px;
    background: var(--accent);
    transition: scale 0.25s var(--glide);
  }

  @media (hover: hover) {
    :is(.play, .speed):hover {
      scale: 1.05;
    }

    .moment:hover::before {
      scale: 1 1.9;
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .timeline {
    --play: max(52px, calc(60 * var(--u)));
    --speed: max(44px, calc(46 * var(--u)));
    --knob: calc(22 * var(--u));
    --thick: calc(6 * var(--u));

    flex: none;
    gap: calc(16 * var(--u));
    height: max(56px, calc(66 * var(--u)));
    padding: 0;

    & .speed {
      font-size: max(14px, calc(17 * var(--u)));
    }
  }

  :global([data-layout~='turned']) .timeline {
    --play: max(44px, calc(48 * var(--u)));
    --speed: max(40px, calc(42 * var(--u)));

    display: grid;
    grid-template: 'way way' auto 'play speed' auto / 1fr auto;
    gap: 0;
    height: auto;

    & .way {
      grid-area: way;
      margin: 0 calc(11 * var(--u));
    }

    & .speed {
      align-self: center;
    }
  }
</style>
