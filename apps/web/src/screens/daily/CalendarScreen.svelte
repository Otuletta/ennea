<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import { FIRST_DAY, daysOf, monthOf, today } from '../../daily/calendar';
  import { dailyGame, hasDailyGame, levelOn } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { dailyText } from '../../text';
  import MonthGrid from './MonthGrid.svelte';

  const now = today();
  const thisMonth = monthOf(now);

  let day = $state(now);
  let month = $state(thisMonth);

  const streak = $derived(dailyRecord.streakOn(now));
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
  const about = $derived(dailyText.onDay(day, day === now, levelOn(day)));
  const status = $derived.by(() => {
    const solvedAs = dailyRecord.stateOf(day);
    if (solvedAs !== 'open') return dailyText.states[solvedAs];
    if (isStarted) return dailyText.states.started;
    return dailyText.states[streak.forgiven.has(day) ? 'forgiven' : 'open'];
  });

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

{#snippet turner()}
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
{/snippet}

{#snippet summary()}
  <section class="lead" aria-live="polite">
    <h2><span>{about}</span> <small>{status}</small></h2>
    <i><i style:width="{(solved / days) * 100}%"></i></i>
    <p>
      {#if solved === days}<Icon name="medal" size={26} />{/if}
      {dailyText.medalAndStreak(solved, days, streak.length)}
    </p>
  </section>
{/snippet}

<Page {title} aside={turner} isColumn isSplit>
  <MonthGrid {month} bind:day {now} forgiven={streak.forgiven} />
  {#if layout.isStacked}{@render summary()}{/if}

  {#snippet actions()}
    {#if !layout.isStacked}{@render summary()}{/if}
    {#if day !== now}
      <Pill icon="day" onclick={backToToday}>{dailyText.today}</Pill>
    {/if}
    <Pill
      main
      icon={isOver ? undefined : 'playing'}
      disabled={isOver}
      aria-label={isOver ? dailyText.isSolved(day) : dailyText.open(day, day === now, purpose)}
      onclick={play}
    >
      {isOver ? dailyText.solved : dailyText.verbs[purpose]}
    </Pill>
  {/snippet}
</Page>

<style>
  nav {
    display: flex;
    gap: calc(10 * var(--u));
    margin-top: calc(16 * var(--u));
  }

  nav > :global(button) {
    background: var(--chip);
  }

  section {
    width: calc(360 * var(--u));
  }

  h2,
  p {
    margin: 0;
  }

  h2 {
    font-size: max(18px, calc(32 * var(--u)));
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: -0.02em;
  }

  h2 > :is(span, small) {
    display: block;
  }

  small {
    margin-top: calc(6 * var(--u));
    color: var(--soft);
    font-size: max(15px, calc(21 * var(--u)));
    font-weight: 400;
    letter-spacing: 0;
  }

  section > i {
    display: block;
    width: calc(330 * var(--u));
    height: calc(7 * var(--u));
    margin: calc(34 * var(--u)) 0 calc(14 * var(--u));
    overflow: hidden;
    border-radius: 9px;
    background: var(--rule);
  }

  i > i {
    display: block;
    height: 100%;
    border-radius: 9px;
    background: var(--blue-1);
    transition: width 0.6s var(--glide);
  }

  p {
    color: var(--soft);
    font-size: max(15px, calc(21 * var(--u)));
    line-height: 1.4;
  }

  p > :global(svg) {
    display: inline-block;
    width: 1.3em;
    height: 1.3em;
    vertical-align: -0.3em;
    color: var(--streak);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    nav {
      gap: calc(8 * var(--u));
      order: -1;
      margin: 0 0 0 auto;
    }

    section {
      width: auto;
      padding: 0 calc(2 * var(--u));
    }

    h2 {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      font-size: max(16px, calc(19 * var(--u)));
      letter-spacing: -0.01em;
    }

    small {
      margin: 0;
      font-size: inherit;
    }

    section > i {
      width: auto;
      height: calc(6 * var(--u));
      margin: calc(14 * var(--u)) 0 calc(8 * var(--u));
    }

    p {
      font-size: max(14px, calc(16 * var(--u)));
      line-height: 1.35;
    }
  }

  :global([data-layout~='turned']) {
    nav {
      gap: calc(4 * var(--u));
      margin: 0;
    }

    section {
      width: calc(330 * var(--u));
    }

    h2 {
      font-size: max(16px, calc(22 * var(--u)));
    }

    small {
      margin-top: calc(2 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
    }

    section > i {
      width: calc(280 * var(--u));
      height: calc(5 * var(--u));
      margin: calc(14 * var(--u)) 0 calc(8 * var(--u));
    }

    p {
      font-size: max(12.5px, calc(14 * var(--u)));
    }
  }
</style>
