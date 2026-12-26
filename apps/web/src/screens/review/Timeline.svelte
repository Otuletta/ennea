<script lang="ts">
  import { hasSystemKey } from '../../play/keyboard';
  import type { Replay } from '../../replay/replay.svelte';
  import Rope from '../../ropes/Rope.svelte';
  import { clock, text } from '../../text';

  let { replay }: { replay: Replay } = $props();

  let rail: HTMLElement;

  const time = $derived(clock(Math.floor(replay.at / 1000)));
  const across = (at: number) => `${(at / replay.duration) * 100}%`;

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

<div class="timeline">
  <div class="rope"><Rope name="end-flat" /></div>
  <div
    bind:this={rail}
    class="track"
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
    {#each replay.moments as moment (moment)}
      <i class={{ current: moment === replay.moment }} style:left={across(moment.at)}></i>
    {/each}
    <span style:left={across(replay.at)}></span>
  </div>
</div>

<style>
  .timeline {
    --reach: calc(17 * var(--u));

    position: relative;
    height: max(44px, calc(48 * var(--u)));
    padding: 0 var(--reach);
  }

  .rope {
    position: absolute;
    inset: calc(-20 * var(--u)) 0 calc(-20 * var(--u)) -60vw;
    overflow: clip;
    pointer-events: none;
  }

  .rope > :global(img) {
    position: absolute;
    top: 50%;
    right: calc(-160 * var(--u));
    width: max(calc(1040 * var(--u)), 50vw);
    translate: 0 -50%;
  }

  .track {
    position: relative;
    height: 100%;
    cursor: pointer;
    outline: none;
    touch-action: none;
  }

  .track::before {
    content: '';
    position: absolute;
    inset: 0 calc(-1 * var(--reach));
  }

  i {
    position: absolute;
    top: 50%;
    width: calc(8 * var(--u));
    height: calc(27 * var(--u));
    border-radius: calc(2 * var(--u));
    background: var(--coral);
    translate: -50% -50%;
    transition: height 0.2s ease;
  }

  .current {
    height: calc(38 * var(--u));
  }

  span {
    position: absolute;
    top: 50%;
    width: calc(34 * var(--u));
    height: calc(34 * var(--u));
    border: calc(4 * var(--u)) solid var(--glow);
    border-radius: 50%;
    background: var(--fill);
    translate: -50% -50%;
  }

  .track:focus-visible span {
    outline: 2px solid var(--ink);
    outline-offset: 2px;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .rope {
    right: calc(-14 * var(--u));

    & > :global(img) {
      right: calc(-190 * var(--u));
      width: calc(100vw + 420 * var(--u));
    }
  }

  :global([data-layout~='turned']) .rope {
    left: 0;
    mask-image: linear-gradient(to right, transparent, #000 12%);

    & > :global(img) {
      width: calc(860 * var(--u));
    }
  }
</style>
