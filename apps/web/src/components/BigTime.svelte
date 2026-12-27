<script lang="ts">
  import { layout } from '../layout/layout.svelte';
  import Figures from './Figures.svelte';
  import type { Figure } from './lineup';

  let { time, color }: { time: string; color: string } = $props();

  const LOOSE = 8;

  const figures = $derived(
    [...time].map((glyph): Figure => ({ glyph, color, isFlat: glyph === ':' })),
  );
  const within = $derived.by((): [number, number] => {
    if (layout.isTurned) return [790, 196];
    if (layout.isTall) return [480, 300];
    return layout.isStacked ? [330, 222] : [1328, 496];
  });
  const lines = $derived.by(() => {
    const cut = layout.isStacked ? time.lastIndexOf(':') + 1 : 0;
    return [figures.slice(0, cut), figures.slice(cut)].filter(({ length }) => length > 0);
  });
</script>

<div role="img" aria-label={time}>
  {#each lines as line, index (index)}
    <Figures figures={line} {within} gap={LOOSE} />
  {/each}
</div>

<style>
  div {
    position: absolute;
    top: calc(206 * var(--u));
    right: calc(56 * var(--u));
    left: calc(56 * var(--u));
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: calc(496 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) div {
    position: static;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(14 * var(--u));
    height: auto;
    min-height: 0;
    padding: calc(16 * var(--u)) 0;
  }

  :global([data-layout~='turned']) div {
    position: static;
    flex: 1;
    align-items: center;
    height: auto;
    min-height: 0;
  }
</style>
