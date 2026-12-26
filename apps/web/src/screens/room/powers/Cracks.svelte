<script lang="ts">
  import { untrack } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { fade } from 'svelte/transition';

  import { cracksFrom } from '../../../effects/drawn';
  import { columnOf, middleOf, rowOf } from '../../../play/cells';

  const GROWTH = 18_000;

  let { cell }: { cell: number } = $props();

  const origin = untrack(() => cell);
  const x = middleOf(columnOf(origin));
  const y = middleOf(rowOf(origin));
  const lines = cracksFrom(x, y);

  function spread(_: Element) {
    return {
      duration: GROWTH,
      easing: cubicOut,
      css: (t: number) =>
        `clip-path: circle(${8 + t * 44}% at ${(x / 9) * 100}% ${(y / 9) * 100}%)`,
    };
  }
</script>

<div class="ice" aria-hidden="true" transition:fade={{ duration: 900 }}></div>
<svg viewBox="0 0 9 9" aria-hidden="true" in:spread out:fade={{ duration: 500 }}>
  <path class="deep" d={lines} />
  <path d={lines} />
</svg>

<style>
  .ice,
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .ice {
    border-radius: calc(0.2 * var(--b));
    background: radial-gradient(
      closest-side,
      color-mix(in srgb, var(--rime) 10%, transparent) 70%,
      color-mix(in srgb, var(--rime) 52%, transparent) 140%
    );
  }

  svg {
    clip-path: circle(52% at 50% 50%);
    fill: none;
    stroke-linejoin: round;
  }

  path {
    stroke: var(--crack);
    stroke-width: 0.034;
  }

  .deep {
    stroke: var(--ground);
    stroke-width: 0.06;
    transform: translate(0.03px, 0.04px);
  }
</style>
