<script lang="ts">
  import Frame from '../../components/Frame.svelte';
  import Icon from '../../components/Icon.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import { FIRST_DAY, daysOf, monthOf, today } from '../../daily/calendar';
  import { dailyGame, hasDailyGame, levelOn } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import { router } from '../../navigation/router.svelte';
  import { dailyText } from '../../text';
  import MonthGrid from './MonthGrid.svelte';

  const now = today();
  const thisMonth = monthOf(now);

  let day = $state(now);
  let month = $state(thisMonth);

  const streak = $derived(dailyRecord.streakOn(now));
  const savedOn = $derived([...streak.forgiven].find((day) => monthOf(day) === thisMonth) ?? null);
  const isSolved = $derived(dailyRecord.has(day));
  const isStarted = $derived(hasDailyGame(day));
  const purpose = $derived(isSolved ? 'see' : isStarted ? 'resume' : 'play');
  const isOver = $derived(isSolved && !isStarted);

  const days = $derived(daysOf(month).length);
  const solved = $derived(dailyRecord.solvedIn(month));
  const year = $derived(dailyText.year(month));
  const title = $derived(
    year === dailyText.year(thisMonth)
      ? dailyText.month(month)
      : `${dailyText.month(month)} ${year}`,
  );
  const about = $derived(
    dailyText.about(
      day,
      day === now,
      levelOn(day),
      dailyRecord.stateOf(day),
      !isSolved && streak.forgiven.has(day),
    ),
  );

  function turn(by: 1 | -1) {
    month += by;
    day = Math.min(now, by === 1 ? daysOf(month)[0]! : daysOf(month).at(-1)!);
  }

  function backToToday() {
    day = now;
    month = thisMonth;
  }

  function play() {
    dailyGame(day)?.resume();
    router.go(day === now ? { screen: 'daily' } : { screen: 'daily', day });
  }
</script>

<Frame>
  <MonthGrid {month} bind:day {now} forgiven={streak.forgiven} />

  <section style:--letters={title.length}>
    <header>
      <h1 aria-live="polite">{title}</h1>
      <nav>
        <RoundButton
          icon="back"
          label={dailyText.previousMonth}
          disabled={month <= monthOf(FIRST_DAY)}
          onclick={() => turn(-1)}
        />
        <RoundButton
          icon="forward"
          label={dailyText.nextMonth}
          disabled={month >= thisMonth}
          onclick={() => turn(1)}
        />
      </nav>
    </header>
    <p>{about}</p>
    <p class={{ won: solved === days }}>
      {#if solved === days}<Icon name="medal" size={34} />{/if}
      {dailyText.medalProgress(solved, days)}
    </p>
    <p class="streak">{dailyText.streak(streak.length)} {dailyText.joker(savedOn)}</p>
  </section>

  {#snippet actions()}
    <Pill
      main
      disabled={isOver}
      aria-label={isOver ? dailyText.isSolved(day) : dailyText.open(day, day === now, purpose)}
      onclick={play}
    >
      {isOver ? dailyText.solved : dailyText.verbs[purpose]}
    </Pill>
    {#if day !== now}<Pill onclick={backToToday}>{dailyText.today}</Pill>{/if}
  {/snippet}
</Frame>

<style>
  section {
    max-width: calc(500 * var(--u));
  }

  h1 {
    margin: 0 0 0 calc(-4 * var(--u));
    font-size: calc(min(92, 1050 / var(--letters)) * var(--u));
    line-height: 1.04;
    letter-spacing: -0.028em;
    white-space: nowrap;
  }

  nav {
    display: flex;
    gap: calc(8 * var(--u));
    margin: calc(10 * var(--u)) 0 calc(18 * var(--u)) calc(-15 * var(--u));
  }

  p {
    display: flex;
    align-items: center;
    gap: calc(6 * var(--u));
    margin: 0 0 calc(4 * var(--u));
    font-size: max(14px, calc(25 * var(--u)));
    line-height: 1.35;
  }

  .won {
    color: var(--mine);
  }

  .streak {
    margin-top: calc(18 * var(--u));
    font-size: max(13px, calc(21 * var(--u)));
    color: var(--soft);
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    h1 {
      margin-left: calc(-1 * var(--u));
      font-size: calc(min(42, 450 / var(--letters)) * var(--u));
      line-height: 1.15;
    }

    nav {
      flex: none;
      gap: 0;
      margin: 0 calc(-10 * var(--u)) 0 0;
    }

    p {
      margin: 0;
      font-size: max(14px, calc(18 * var(--u)));
    }

    .streak {
      margin-top: calc(6 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
    }
  }

  :global([data-layout='tall']) section {
    max-width: none;
  }

  :global([data-layout~='upright']) section {
    max-width: none;
  }

  :global([data-layout~='turned']) {
    section {
      width: calc(310 * var(--u));
    }

    p {
      font-size: max(13px, calc(16 * var(--u)));
    }

    h1 {
      font-size: calc(min(40, 420 / var(--letters)) * var(--u));
    }

    .streak {
      font-size: max(12px, calc(14 * var(--u)));
    }
  }
</style>
