<script lang="ts">
  import { untrack } from 'svelte';
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  import { columnOf, middleOf, rowOf } from '../play/cells';

  let { cell, isHollow }: { cell: number | null; isHollow: boolean } = $props();

  let latest = untrack(() => cell ?? 0);

  const place = new Spring(
    untrack(() => spot(latest)),
    { stiffness: 0.17, damping: 0.72 },
  );
  const stretch = $derived.by(() => {
    const across = Math.abs(place.target.x - place.current.x);
    const down = Math.abs(place.target.y - place.current.y);
    return {
      x: 1 + Math.min(across * 0.16, 0.4) - Math.min(down * 0.05, 0.12),
      y: 1 + Math.min(down * 0.16, 0.4) - Math.min(across * 0.05, 0.12),
    };
  });

  $effect(() => {
    if (cell === null) return;
    latest = cell;
    void place.set(spot(cell), { instant: prefersReducedMotion.current });
  });

  function spot(at: number) {
    return { x: middleOf(columnOf(at)) - 0.5, y: middleOf(rowOf(at)) - 0.5 };
  }
</script>

<div
  class={['aim', { hollow: isHollow, away: cell === null }]}
  style:transform="translate({place.current.x * 100}%, {place.current.y * 100}%)"
>
  <i style:transform="scale({stretch.x}, {stretch.y})"></i>
</div>

<style>
  .aim {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1;
    width: calc(100% / 9);
    height: calc(100% / 9);
    pointer-events: none;
    will-change: transform;
    transition:
      opacity 0.25s ease,
      scale 0.35s var(--glide);
  }

  .away {
    opacity: 0;
    scale: 0.9;
  }

  i {
    position: absolute;
    inset: 1.3%;
    border-radius: calc(0.16 * var(--b));
    background: var(--chosen);
    box-shadow:
      inset 0 0 0 max(2px, calc(0.07 * var(--b))) var(--chosen),
      0 0 0 calc(0.045 * var(--focus, 0) * var(--b)) var(--ink);
    transition: background 0.2s ease;
  }

  .hollow i {
    background: transparent;
  }
</style>
