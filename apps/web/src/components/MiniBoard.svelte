<script lang="ts">
  import { CELLS, columnOf, rowOf } from '../play/cells';

  interface Props {
    given: readonly number[];
    solved: readonly number[];
    tint?: string;
  }

  let { given, solved, tint = 'var(--ink)' }: Props = $props();

  const givenCells = $derived(new Set(given));
  const solvedCells = $derived(new Set(solved));
  const place = (cell: number, offset: (cell: number) => number) =>
    offset(cell) + Math.floor(offset(cell) / 3) * 0.25;
</script>

<svg viewBox="0 0 9.5 9.5" aria-hidden="true" style:--tint={tint}>
  {#each CELLS as cell (cell)}
    <rect
      class={{ given: givenCells.has(cell), solved: solvedCells.has(cell) }}
      x={place(cell, columnOf) + 0.09}
      y={place(cell, rowOf) + 0.09}
      width="0.82"
      height="0.82"
      rx="0.24"
    />
  {/each}
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    overflow: visible;
  }

  rect {
    fill: var(--ink);
    fill-opacity: 0.07;
    transform-box: fill-box;
    transform-origin: center;
    transition:
      fill 0.5s ease,
      fill-opacity 0.5s ease;
  }

  .given {
    fill-opacity: 0.24;
  }

  .solved {
    fill: var(--tint);
    fill-opacity: 1;
    animation: pop 0.6s var(--bounce);
  }

  @keyframes pop {
    30% {
      transform: scale(1.9);
    }
  }
</style>
