<script lang="ts">
  import { layout } from '../layout/layout.svelte';
  import Figures from './Figures.svelte';
  import type { Figure } from './lineup';

  let { figures }: { figures: readonly Figure[] } = $props();

  const rows = $derived(
    layout.isStacked ? [0, 3, 6].map((at) => figures.slice(at, at + 3)) : [figures],
  );
  const hasFallen = $derived(figures.some(({ lies }) => lies));
  const size = $derived((layout.isTall ? 205 : 158) * (hasFallen ? 0.95 : 1));
  const within = $derived.by((): [number, number] | undefined => {
    if (layout.isStacked) return undefined;
    return layout.isTurned ? [790, 176] : [1000, 300];
  });
</script>

<div>
  {#each rows as row, index (index)}
    <Figures figures={row} {size} {within} gap={layout.isStacked ? 16 : 8} />
  {/each}
</div>

<style>
  div {
    position: absolute;
    right: calc(52 * var(--u));
    bottom: calc(260 * var(--u));
    display: flex;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) div {
    position: static;
    flex: 1;
    flex-direction: column;
    gap: calc(20 * var(--u));
    align-items: center;
    justify-content: center;
    min-height: 0;
  }

  :global([data-layout~='turned']) div {
    position: static;
    flex: 1;
    align-items: center;
    justify-content: center;
    min-height: 0;
  }
</style>
