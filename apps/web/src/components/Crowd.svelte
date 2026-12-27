<script lang="ts">
  import { layout } from '../layout/layout.svelte';
  import Figures from './Figures.svelte';
  import type { Figure } from './lineup';

  type Room = readonly [width: number, height: number];

  interface Props {
    figures: readonly Figure[];
    wide: Room;
    stacked: Room;
    turned?: Room;
    rows?: number;
    gap?: number;
    label?: string;
  }

  let { figures, wide, stacked, turned = [796, 170], rows = 1, gap, label }: Props = $props();

  const SPACIOUS = 1.35;

  const room = $derived.by((): Room => {
    if (layout.isTurned) return turned;
    if (layout.isTall) return [stacked[0] * SPACIOUS, stacked[1] * SPACIOUS];
    return layout.isStacked ? stacked : wide;
  });
  const lines = $derived.by(() => {
    const amount = layout.isStacked ? rows : 1;
    const longest = Math.ceil(figures.length / amount);
    return Array.from({ length: amount }, (_, row) =>
      figures.slice(row * longest, (row + 1) * longest),
    );
  });
</script>

{#each lines as line, index (index)}
  <Figures figures={line} across={room} {gap} label={index === 0 ? label : undefined} />
{/each}
