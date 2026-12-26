<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { FIRST_DAY, daysOf, monthOf, weekdayOf } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
  import { dailyText } from '../../text/daily';

  interface Props {
    month: number;
    day: number;
    now: number;
    forgiven: ReadonlySet<number>;
  }

  let { month = $bindable(), day = $bindable(), now, forgiven }: Props = $props();

  const days = $derived(daysOf(month));
  const offset = $derived(weekdayOf(days[0]!));
  const weeks = $derived(Math.ceil((offset + days.length) / 7));

  function choose(chosen: number) {
    day = chosen;
  }

  function turn(by: 1 | -1) {
    month += by;
    day = Math.min(now, by === 1 ? daysOf(month)[0]! : daysOf(month).at(-1)!);
  }
</script>

<div class="calendar" style:--weeks={weeks}>
  <header>
    <button
      class="back"
      aria-label={dailyText.previousMonth}
      disabled={month <= monthOf(FIRST_DAY)}
      onclick={() => turn(-1)}
    >
      <Icon name="chevron" size={26} />
    </button>
    <h2 aria-live="polite">{dailyText.month(month)} <small>{dailyText.year(month)}</small></h2>
    <button
      class="next"
      aria-label={dailyText.nextMonth}
      disabled={month >= monthOf(now)}
      onclick={() => turn(1)}
    >
      <Icon name="chevron" size={26} />
    </button>
  </header>

  <div class="weekdays" aria-hidden="true">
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
        onclick={() => choose(at)}
      >
        <span>{index + 1}</span>
      </button>
    {/each}
  </div>
</div>

<style>
  .calendar {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    padding: calc(22 * var(--u)) calc(30 * var(--u)) calc(26 * var(--u));
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  header button {
    display: grid;
    place-items: center;
    width: max(44px, calc(60 * var(--u)));
    height: max(44px, calc(60 * var(--u)));
    border-radius: 50%;
    color: var(--soft);
  }

  header button:disabled {
    opacity: 0.25;
  }

  .back :global(svg) {
    rotate: 90deg;
  }

  .next :global(svg) {
    rotate: -90deg;
  }

  h2 {
    margin: 0;
    font-size: max(19px, calc(32 * var(--u)));
    font-weight: 400;
    line-height: 1.2;
  }

  small {
    font-size: 0.7em;
    color: var(--soft);
  }

  .weekdays,
  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
  }

  .weekdays {
    padding: calc(8 * var(--u)) 0 calc(4 * var(--u));
    font-size: max(12px, calc(16 * var(--u)));
    line-height: 1.3;
    text-align: center;
    color: var(--soft);
  }

  .days {
    grid-template-rows: repeat(var(--weeks), minmax(0, 1fr));
  }

  .days button {
    display: grid;
    place-items: center;
    min-width: 0;
    min-height: 0;
    container-type: size;
    font-size: max(15px, calc(24 * var(--u)));
    font-weight: 450;
    font-variant-numeric: tabular-nums;
  }

  .days button:disabled {
    opacity: 0.28;
  }

  .days span {
    display: grid;
    place-items: center;
    width: min(88cqw, 88cqh);
    height: min(88cqw, 88cqh);
    border-radius: 50%;
    line-height: 1;
    transition:
      background 0.2s ease,
      box-shadow 0.2s ease;
  }

  .solved span {
    background: color-mix(in srgb, var(--mine) 26%, transparent);
    color: var(--mine);
    font-weight: 650;
  }

  .late span {
    box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--mine) 60%, transparent);
    color: var(--mine);
  }

  .forgiven span {
    border: 1.5px dashed var(--amber);
    color: var(--amber);
  }

  .today span {
    font-weight: 750;
    text-decoration: underline;
    text-underline-offset: 0.28em;
    text-decoration-thickness: 2px;
  }

  .days button[aria-pressed='true'] span {
    border: 0;
    background: var(--lens);
    box-shadow: none;
    color: var(--lens-ink);
  }

  @media (hover: hover) {
    header button:enabled:hover,
    .days button:enabled:hover span {
      background: var(--chip);
    }

    .days button[aria-pressed='true']:hover span {
      background: var(--lens);
    }
  }

  :global([data-layout~='phone']) .calendar {
    padding: calc(8 * var(--u)) calc(14 * var(--u)) calc(12 * var(--u));
  }

  :global([data-layout~='turned']) {
    header button {
      height: 36px;
    }

    .weekdays {
      padding: 0;
    }
  }
</style>
