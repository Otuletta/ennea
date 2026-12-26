<script lang="ts" module>
  import type { Level } from '@sudoku/model';

  export interface KnotRecord {
    level: Level;
    best: string | null;
    details: string[];
  }
</script>

<script lang="ts">
  import { layout } from '../../layout/layout.svelte';
  import Rope from '../../ropes/Rope.svelte';
  import { SHIFTS } from '../../ropes/shifts';
  import { LEVELS } from '../../text';

  let { knots, label }: { knots: KnotRecord[]; label: string } = $props();

  const isBrief = $derived(knots.every(({ details }) => details.length === 0));
  const lines = $derived(layout.isStacked ? [knots.slice(0, 3), knots.slice(3)] : [knots]);
</script>

<div class={['knots', { brief: isBrief }]} role="list" aria-label={label}>
  {#each lines as line, index (index)}
    <div class="line" role="presentation">
      {#each line as { level, best, details } (level)}
        <div class="record" role="listitem">
          <div class="knot">
            <Rope name="knot-{level}" style="transform: translateX({SHIFTS[level]}%)" />
          </div>
          <span class="level">{LEVELS[level]}</span>
          <span class="best">{best ?? '–'}</span>
          {#each details as detail (detail)}<span class="detail">{detail}</span>{/each}
        </div>
      {/each}
    </div>
  {/each}
  {#if layout.isStacked}<Rope name="end-flat" class="beam" />{/if}
</div>

<style>
  .knots {
    --s: var(--u);
    --column: calc(213.3 * var(--s));
    --un: calc(32.5 * var(--s));
    --middle: calc(278 * var(--s));
    --below: calc(128 * var(--s));
  }

  .line {
    position: absolute;
    top: 0;
    left: calc(50cqw - 3 * var(--column));
    display: flex;
    width: calc(6 * var(--column));
    height: calc(var(--middle) + var(--below) + 160 * var(--s));
  }

  .record {
    position: relative;
    display: flex;
    flex: none;
    flex-direction: column;
    align-items: center;
    width: var(--column);
    padding-top: calc(var(--middle) + var(--below));
    line-height: 1.2;
    white-space: nowrap;
  }

  .knot {
    position: absolute;
    top: calc(var(--middle) - 8.604 * var(--un));
    left: calc(50% - 4.3 * var(--un));
    width: calc(8.6 * var(--un));
    height: calc(12.9 * var(--un));
    transform: scaleX(-1);
  }

  .knot > :global(img) {
    width: 100%;
    height: 100%;
  }

  span {
    position: relative;
  }

  .level {
    font-size: max(13px, calc(24 * var(--s)));
  }

  .best {
    font-size: calc(54 * var(--s));
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
  }

  .detail {
    font-size: max(13px, calc(20 * var(--s)));
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .knots {
    --s: min(100cqw / 390, 100cqh / 844);
    --column: calc(124 * var(--s));
    --un: calc(19 * var(--s));
    --middle: calc(156 * var(--s));
    --below: calc(68 * var(--s));
    --second: calc(343 * var(--s));

    & .line {
      left: calc(50cqw - 1.5 * var(--column));
      width: calc(3 * var(--column));
      height: calc(306 * var(--s));
    }

    & .line:nth-child(2) {
      top: var(--second);
      height: calc(310 * var(--s));
      clip-path: inset(0 -20cqw -20cqh);
    }

    & > :global(.beam) {
      position: absolute;
      top: calc(var(--second) - 45 * var(--s));
      left: calc(50cqw - 560 * var(--s));
      width: calc(1120 * var(--s));
      height: calc(93.3 * var(--s));
    }

    & .level {
      font-size: max(13px, calc(15 * var(--s)));
    }

    & .best {
      font-size: calc(27 * var(--s));
    }

    & .detail {
      font-size: max(12px, calc(14 * var(--s)));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .brief {
    --second: calc(303 * var(--s));
  }

  :global([data-layout~='turned']) .knots {
    --column: calc(124 * var(--s));
    --un: calc(15 * var(--s));
    --middle: calc(116 * var(--s));
    --below: calc(56 * var(--s));

    & .line {
      height: calc(270 * var(--s));
    }

    & .level {
      font-size: max(12px, calc(15 * var(--s)));
    }

    & .best {
      font-size: calc(26 * var(--s));
    }

    & .detail {
      font-size: max(12px, calc(13 * var(--s)));
    }
  }
</style>
