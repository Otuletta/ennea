<script lang="ts">
  import Figures from '../../components/Figures.svelte';
  import type { Figure } from '../../components/lineup';
  import { WEEK, dateOf, weekdayOf } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { dailyText } from '../../text';

  let { day }: { day: number } = $props();

  const size = $derived(layout.isStacked ? (layout.isTall ? 48 : 36) : layout.isTurned ? 32 : 66);
  const forgiven = $derived(dailyRecord.streakOn(day).forgiven);
  const days = $derived(WEEK.map((_, index) => day - WEEK.length + 1 + index));

  function figureOf(date: number): Figure {
    const glyph = String(dateOf(date).getUTCDate());
    if (dailyRecord.has(date)) {
      return { glyph, ink: dailyRecord.stateOf(date) === 'late' ? 'blue' : 'navy' };
    }
    return date === day ? { glyph, ink: 'sand' } : { glyph, look: 'dashed' };
  }

  function describe(date: number): string {
    const state = dailyRecord.stateOf(date);
    return dailyText.day(date, state, state === 'open' && forgiven.has(date));
  }
</script>

<ol>
  {#each days as date (date)}
    <li class={{ today: date === day }} aria-label={describe(date)}>
      <Figures figures={[figureOf(date)]} {size} />
      <span aria-hidden="true">{dailyText.weekdays[weekdayOf(date)]}</span>
    </li>
  {/each}
</ol>

<style>
  ol {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    width: 100%;
    margin: 0;
    padding: 0 calc(30 * var(--u));
    list-style: none;
  }

  li {
    display: flex;
    flex-direction: column;
    gap: calc(10 * var(--u));
    align-items: center;
    color: var(--soft);
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.3;
  }

  .today {
    color: var(--ink);
    font-weight: 700;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) ol {
    padding: 0;

    & li {
      gap: calc(6 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
    }
  }

  :global([data-layout~='turned']) ol {
    width: calc(460 * var(--u));

    & li {
      gap: calc(2 * var(--u));
      font-size: max(12px, calc(12.5 * var(--u)));
    }
  }
</style>
