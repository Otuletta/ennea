<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { WEEK, weekdayOf } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
  import { dailyText } from '../../text';

  let { day, forgiven }: { day: number; forgiven: ReadonlySet<number> } = $props();

  const days = $derived(
    Array.from({ length: WEEK.length }, (_, index) => {
      const date = day - WEEK.length + 1 + index;
      return {
        date,
        letter: dailyText.weekdays[weekdayOf(date)]!,
        isDone: dailyRecord.stateOf(date) === 'solved' || forgiven.has(date),
      };
    }),
  );
</script>

<div class="week" aria-hidden="true">
  {#each days as { date, letter, isDone } (date)}
    <span class={{ done: isDone, today: date === day }}>
      <i>
        {#if isDone}<Icon name="check" size={26} />{/if}
      </i>
      {letter}
    </span>
  {/each}
</div>

<style>
  .week {
    display: flex;
    gap: calc(14 * var(--u));
    margin-top: calc(40 * var(--u));
  }

  span {
    display: grid;
    justify-items: center;
    gap: calc(8 * var(--u));
    color: var(--soft);
    font-size: max(13px, calc(20 * var(--u)));
    line-height: 1.2;
  }

  i {
    display: grid;
    place-items: center;
    width: calc(52 * var(--u));
    height: calc(52 * var(--u));
    border-radius: 50%;
    background: var(--chip);
  }

  .done i {
    background: var(--fill);
    color: var(--on);
  }

  .today {
    color: var(--ink);
  }

  .today:not(.done) i {
    box-shadow: inset 0 0 0 2px var(--fill);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .week {
    justify-content: space-between;
    gap: 0;
    margin: calc(20 * var(--u)) 0 calc(8 * var(--u));
  }

  :global([data-layout~='turned']) .week {
    gap: calc(8 * var(--u));
    margin-top: calc(16 * var(--u));
    font-size: 13px;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    i {
      width: calc(40 * var(--u));
      height: calc(40 * var(--u));
    }

    span {
      font-size: max(13px, calc(15 * var(--u)));
    }
  }

  :global([data-layout~='turned']) i {
    width: calc(34 * var(--u));
    height: calc(34 * var(--u));
  }
</style>
