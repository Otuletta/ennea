<script lang="ts">
  import Figures from '../../components/Figures.svelte';
  import type { Figure } from '../../components/lineup';
  import { WEEK, daysOf, weekdayOf } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { dailyText } from '../../text';

  interface Props {
    month: number;
    day: number;
    now: number;
    forgiven: ReadonlySet<number>;
  }

  let { month, day = $bindable(), now, forgiven }: Props = $props();

  const days = $derived(daysOf(month));
  const offset = $derived(weekdayOf(days[0]!));
  const weeks = $derived(Math.ceil((days.length + offset) / WEEK.length));
  const size = $derived.by(() => {
    if (layout.isTurned) return 28;
    if (layout.isTall) return 46;
    return layout.isStacked ? 34 : 56;
  });

  function figureOf(at: number): Figure {
    const glyph = String(at - days[0]! + 1);
    if (at > now) return { glyph, look: 'faint' };
    const state = dailyRecord.stateOf(at);
    if (state !== 'open') return { glyph, ink: state === 'late' ? 'blue' : 'navy' };
    return at === now ? { glyph, ink: 'sand' } : { glyph, look: 'dashed' };
  }
</script>

<div class="calendar" style:--weeks={weeks}>
  <div class="week" aria-hidden="true">
    {#each dailyText.weekdays as weekday, index (index)}<span>{weekday}</span>{/each}
  </div>

  <div class="days" role="group" aria-label={dailyText.month(month)}>
    {#each days as at, index (at)}
      {const state = $derived(dailyRecord.stateOf(at))}
      <button
        class={state}
        style:grid-column-start={index === 0 ? offset + 1 : undefined}
        aria-label={dailyText.day(at, state, state === 'open' && forgiven.has(at))}
        aria-pressed={at === day}
        aria-current={at === now ? 'date' : undefined}
        disabled={at > now}
        onclick={() => (day = at)}
      >
        <Figures figures={[figureOf(at)]} {size} still />
      </button>
    {/each}
  </div>
</div>

<style>
  .calendar {
    --row: calc(min(108, 560 / var(--weeks)) * var(--u));

    position: absolute;
    top: calc(112 * var(--u));
    right: calc(56 * var(--u));
    left: calc(500 * var(--u));
  }

  .week,
  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
  }

  .week {
    height: calc(44 * var(--u));
    color: var(--soft);
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.3;
    text-align: center;
  }

  button {
    position: relative;
    display: grid;
    place-items: center;
    height: var(--row);
  }

  button::before {
    content: '';
    position: absolute;
    inset: calc(4 * var(--u)) calc(14 * var(--u));
    border-radius: calc(22 * var(--u));
    background: var(--chip);
    opacity: 0;
    scale: 0.86;
    transition:
      opacity 0.2s ease,
      scale 0.35s var(--bounce);
  }

  button > :global(svg) {
    position: relative;
    transition: translate 0.35s var(--bounce);
  }

  button[aria-pressed='true']::before {
    opacity: 1;
    scale: 1;
  }

  @media (hover: hover) {
    button:enabled:hover > :global(svg) {
      translate: 0 calc(-3 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .calendar {
    --row: max(40px, calc(min(62, 330 / var(--weeks)) * var(--u)));

    position: static;
    margin: auto 0;

    & .week {
      height: calc(28 * var(--u));
      font-size: max(13px, calc(14.5 * var(--u)));
    }

    & button::before {
      inset: calc(2 * var(--u)) 0;
      border-radius: calc(14 * var(--u));
    }
  }

  :global([data-layout='tall']) .calendar {
    --row: calc(min(74, 420 / var(--weeks)) * var(--u));
  }

  :global([data-layout~='turned']) .calendar {
    --row: calc(58 * var(--u));

    top: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    right: calc(-6 * var(--u));
    left: auto;
    width: calc(440 * var(--u));

    & .days {
      flex: 0 1 calc(var(--weeks) * var(--row));
      grid-auto-rows: minmax(0, 1fr);
      min-height: 0;
    }

    & button {
      height: auto;
    }

    & .week {
      flex: none;
      height: calc(18 * var(--u));
      font-size: max(12px, calc(13 * var(--u)));
    }

    & button::before {
      inset: calc(1 * var(--u)) calc(6 * var(--u));
      border-radius: calc(12 * var(--u));
    }
  }
</style>
