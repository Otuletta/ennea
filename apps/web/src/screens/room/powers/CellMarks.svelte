<script lang="ts">
  import { fade } from 'svelte/transition';

  import { dissolve, land } from '../../../components/transitions';
  import { columnOf, middleOf, rowOf } from '../../../play/cells';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { powersText as text } from '../../../text';

  const FUSE = 20_000;

  let { arsenal }: { arsenal: Arsenal } = $props();

  const seconds = $derived(Math.ceil(arsenal.untilRelief / 1000));
</script>

{#if arsenal.golden !== null}
  {#key arsenal.golden}
    <div
      class="cell golden"
      style:--x={middleOf(columnOf(arsenal.golden))}
      style:--y={middleOf(rowOf(arsenal.golden))}
      in:land={{ duration: 700 }}
      out:dissolve
    ></div>
  {/key}
{/if}

{#if arsenal.spotlight !== null}
  <div
    class="cell beam"
    style:--x={middleOf(columnOf(arsenal.spotlight))}
    style:--y={middleOf(rowOf(arsenal.spotlight))}
    transition:fade={{ duration: 600 }}
  ></div>
{/if}

{#if arsenal.bomb !== null}
  <div
    class="cell bomb"
    role="timer"
    aria-label={text.ticking(seconds)}
    style:--x={middleOf(columnOf(arsenal.bomb))}
    style:--y={middleOf(rowOf(arsenal.bomb))}
    style:--left={arsenal.untilRelief / FUSE}
    in:land={{ duration: 520 }}
  >
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <circle class="fuse" cx="8" cy="8" r="5.6" pathLength="1" />
      <g>
        <circle class="flame" cx="8" cy="2.4" r="1.15" />
        <circle class="core" cx="8" cy="2.4" r="0.5" />
      </g>
    </svg>
    <b>{seconds}</b>
  </div>
{/if}

<style>
  .cell {
    position: absolute;
    top: calc((var(--y) - 0.487) * var(--b));
    left: calc((var(--x) - 0.487) * var(--b));
    width: calc(0.974 * var(--b));
    height: calc(0.974 * var(--b));
    pointer-events: none;
  }

  .golden {
    border-radius: calc(0.16 * var(--b));
    background: linear-gradient(
      115deg,
      color-mix(in srgb, var(--sand) 42%, transparent) 35%,
      color-mix(in srgb, var(--sand) 88%, transparent) 50%,
      color-mix(in srgb, var(--sand) 42%, transparent) 65%
    );
    background-size: 300% 100%;
    box-shadow: inset 0 0 0 calc(0.05 * var(--b)) color-mix(in srgb, var(--sand), var(--ink) 22%);
    animation: sheen 2.6s linear infinite;
  }

  .beam::before {
    content: '';
    position: absolute;
    inset: calc(-1.05 * var(--b));
    border-radius: 50%;
    background: radial-gradient(
      closest-side,
      color-mix(in srgb, var(--sand) 72%, transparent) 34%,
      transparent
    );
    animation: sweep 1.9s cubic-bezier(0.45, 0, 0.3, 1);
  }

  .bomb {
    display: grid;
    place-items: center;
  }

  svg {
    position: absolute;
    inset: calc(-0.35 * var(--b));
    overflow: visible;
    fill: none;
  }

  .fuse {
    stroke: color-mix(in srgb, var(--sand), var(--flame) 50%);
    stroke-width: 1.3;
    stroke-dasharray: var(--left) 1;
    transform: rotate(-90deg);
    transform-origin: center;
  }

  g {
    rotate: calc(var(--left) * 1turn);
    transform-origin: 8px 8px;
  }

  .flame {
    fill: var(--flame);
  }

  .core {
    fill: var(--sand);
  }

  b {
    font-size: calc(0.42 * var(--b));
    font-weight: inherit;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  @keyframes sheen {
    to {
      background-position: -300% 0;
    }
  }

  @keyframes sweep {
    from {
      opacity: 0;
      translate: calc(-2.4 * var(--b)) calc(-1.6 * var(--b));
    }

    45% {
      opacity: 1;
      translate: calc(1.8 * var(--b)) calc(-0.4 * var(--b));
    }
  }
</style>
