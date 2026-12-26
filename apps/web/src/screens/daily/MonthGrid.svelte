<script lang="ts">
  import { daysOf, weekdayOf } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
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
</script>

<div class="calendar">
  <div class="week" aria-hidden="true">
    {#each dailyText.weekdays as weekday, index (index)}<span>{weekday}</span>{/each}
  </div>

  <div class="days" role="group" aria-label={dailyText.month(month)}>
    {#each days as at, index (at)}
      {const state = $derived(dailyRecord.stateOf(at))}
      {const isForgiven = $derived(state === 'open' && forgiven.has(at))}
      <button
        class={[state, { forgiven: isForgiven, today: at === now }]}
        style:grid-column-start={index === 0 ? offset + 1 : undefined}
        aria-label={dailyText.day(at, state, isForgiven)}
        aria-pressed={at === day}
        aria-current={at === now ? 'date' : undefined}
        disabled={at > now}
        onclick={() => (day = at)}
      >
        <span>{index + 1}</span>
      </button>
    {/each}
  </div>
</div>

<style>
  .calendar {
    --cell: calc(88 * var(--u));
    --gap: calc(11 * var(--u));

    position: absolute;
    top: calc(50% - 318 * var(--u));
    right: 0;
    width: calc(7 * var(--cell) + 6 * var(--gap));
  }

  .week,
  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: var(--gap);
  }

  .week {
    margin-bottom: calc(12 * var(--u));
    font-size: max(13px, calc(22 * var(--u)));
    line-height: 1.3;
    text-align: center;
  }

  button {
    display: grid;
    place-items: center;
    height: var(--cell);
    border-radius: 999px;
    font-size: max(16px, calc(32 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  button:disabled {
    color: var(--faint);
  }

  .days span {
    display: grid;
    place-items: center;
    height: 100%;
    max-width: 100%;
    aspect-ratio: 1;
    border-radius: 50%;
    transition: background 0.2s ease;
  }

  .solved span {
    background: var(--same);
  }

  .late span {
    background: var(--chip);
  }

  .forgiven span {
    box-shadow: inset 0 0 0 max(1.5px, calc(3 * var(--u))) var(--chosen-rim);
  }

  .today span {
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 0.24em;
  }

  .days button[aria-pressed='true'] span {
    background: var(--fill);
    box-shadow: none;
    color: var(--on);
  }

  @media (hover: hover) {
    .open:enabled:hover span {
      background: var(--chip);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .calendar {
    --cell: max(44px, calc(44 * var(--u)));
    --gap: calc(5 * var(--u));

    position: static;
    width: 100%;
    margin: calc(10 * var(--u)) 0 auto;

    & .week,
    & .days {
      column-gap: 0;
    }

    & .week {
      margin-bottom: calc(6 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
    }

    & button {
      font-size: max(16px, calc(18 * var(--u)));
    }
  }

  :global([data-layout='tall']) .calendar {
    --cell: max(44px, calc(62 * var(--u)));

    & button {
      font-size: max(16px, calc(24 * var(--u)));
    }
  }

  :global([data-layout~='turned']) .calendar {
    --cell: min(max(44px, calc(48 * var(--u))), calc((100dvh - 48 * var(--u)) / 6));
    --gap: 0px;

    top: calc(18 * var(--u));
    width: calc(392 * var(--u));

    & .week {
      margin-bottom: calc(2 * var(--u));
      font-size: max(13px, calc(14 * var(--u)));
    }

    & button {
      font-size: max(15px, calc(17 * var(--u)));
    }
  }
</style>
