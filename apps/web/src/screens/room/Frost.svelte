<script lang="ts">
  import { untrack } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion } from 'svelte/motion';
  import { fade } from 'svelte/transition';

  import { land } from '../../components/transitions';
  import { frostFrom } from '../../effects/drawn';
  import { columnOf, middleOf, rowOf } from '../../play/cells';
  import type { Match } from '../../room/match.svelte';
  import { text } from '../../text';

  let { match }: { match: Match } = $props();

  const seconds = $derived(Math.ceil(match.frozenFor / 1000));

  function origin() {
    const cell = untrack(() => match.selected);
    return { x: middleOf(columnOf(cell)), y: middleOf(rowOf(cell)) };
  }

  function creep(_: Element, { x, y }: { x: number; y: number }) {
    return {
      duration: prefersReducedMotion.current ? 0 : 1_100,
      easing: cubicOut,
      css: (t: number) => `clip-path: circle(${t * 150}% at ${(x / 9) * 100}% ${(y / 9) * 100}%)`,
    };
  }
</script>

{#if seconds > 0}
  {const { x, y } = origin()}
  <div class="frost" in:creep={{ x, y }} out:fade={{ duration: 700 }}>
    <svg viewBox="0 0 9 9" aria-hidden="true"><path d={frostFrom(x, y)} /></svg>
    <div class="count" role="status" aria-label="{text.frozen} {text.seconds(seconds)}">
      <strong>
        {#key seconds}<span in:land={{ duration: 420 }}>{seconds}</span>{/key}
      </strong>
      {text.frozen}
    </div>
  </div>
{/if}

<style>
  .frost {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: calc(0.2 * var(--b));
    background: var(--ice);
    pointer-events: none;
  }

  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    fill: none;
    stroke: var(--rime);
    stroke-width: 0.022;
    stroke-linecap: round;
  }

  .count {
    position: relative;
    display: grid;
    align-content: center;
    justify-items: center;
    width: calc(2.8 * var(--b));
    height: calc(2.8 * var(--b));
    font-size: max(13px, calc(0.34 * var(--b)));
    line-height: 1.1;
  }

  strong {
    font-size: calc(1.9 * var(--b));
    font-weight: inherit;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  span {
    display: block;
  }
</style>
