<script lang="ts" module>
  import type { Mode } from '@sudoku/model';

  import { tintOf } from '../room/colors';
  import type { Figure } from './lineup';

  const of = (glyph: number, color: number, look: Partial<Figure> = {}): Figure => ({
    glyph: String(glyph),
    color: tintOf(color),
    ...look,
  });

  const SCENES: Record<Mode, Figure[]> = {
    race: [
      of(1, 0, { lean: 14, gap: 12 }),
      of(2, 1, { lean: 14, gap: 12 }),
      of(3, 2, { lean: 14 }),
    ],
    sprint: [
      { glyph: '3', ink: 'sand', gap: 3 },
      { glyph: ':', ink: 'navy', isFlat: true, gap: 3 },
      { glyph: '0', ink: 'navy', gap: 3 },
      { glyph: '0', ink: 'navy' },
    ],
    duel: [of(1, 0, { tilt: -11, gap: 56 }), of(2, 1, { tilt: 11 })],
    conquest: [
      of(7, 0, { gap: 1 }),
      of(3, 1, { gap: 1 }),
      of(9, 2, { gap: 1 }),
      of(5, 0, { gap: 1 }),
      of(1, 3),
    ],
    lines: [of(1, 0, { gap: 1 }), of(1, 0, { gap: 1 }), of(1, 0)],
    survival: [of(1, 0, { gap: 3 }), of(2, 1, { gap: 5 }), of(3, 2, { lies: 1 })],
    coop: [of(1, 0, { gap: -3 }), of(2, 1, { gap: -2 }), of(3, 2, { gap: -2 }), of(4, 3)],
  };
</script>

<script lang="ts">
  import Figures from './Figures.svelte';

  let { mode, within }: { mode: Mode; within: readonly [width: number, height: number] } = $props();
</script>

<Figures figures={SCENES[mode]} {within}>
  {#snippet children({ placed })}
    {#if mode === 'duel'}
      {const from = $derived(placed[0]!.x + 8)}
      {const to = $derived(placed[1]!.x - 12)}
      {const middle = $derived((from + to) / 2)}
      <g class="rope">
        <path d="M{from} -33Q{middle} -24 {to} -33" />
        <path class="twist" d="M{from} -33Q{middle} -24 {to} -33" />
        <path class="flag" d="M{middle - 5} -30h10v15l-5 -4.5l-5 4.5z" />
      </g>
    {/if}
  {/snippet}
</Figures>

<style>
  path {
    fill: none;
    stroke: var(--sand);
    stroke-width: 4.6;
    stroke-linecap: round;
  }

  .twist {
    stroke: color-mix(in srgb, var(--sand), #5a3f1c 55%);
    stroke-width: 1.5;
    stroke-dasharray: 2.4 3.4;
  }

  .flag {
    fill: var(--accent);
    stroke: none;
  }

  .rope {
    animation: appear 0.4s 0.35s ease both;
  }

  @keyframes appear {
    from {
      opacity: 0;
    }
  }
</style>
