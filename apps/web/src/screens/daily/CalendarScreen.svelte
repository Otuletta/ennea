<script lang="ts">
  import AccountButton from '../../components/AccountButton.svelte';
  import Actions from '../../components/Actions.svelte';
  import Logo from '../../components/Logo.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { monthOf, today } from '../../daily/calendar';
  import { dailyGame, hasDailyGame } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import { router } from '../../navigation/router.svelte';
  import { dailyText } from '../../text/daily';
  import { text } from '../../text/es';
  import Medal from './Medal.svelte';
  import MonthGrid from './MonthGrid.svelte';

  const now = today();
  const thisMonth = monthOf(now);

  let day = $state(now);
  let month = $state(thisMonth);

  const streak = $derived(dailyRecord.streakOn(now));
  const savedOn = $derived([...streak.forgiven].find((day) => monthOf(day) === thisMonth) ?? null);
  const isSolved = $derived(dailyRecord.has(day));
  const isStarted = $derived(hasDailyGame(day));
  const verb = $derived(isSolved ? 'Ver' : isStarted ? 'Seguir' : 'Jugar');

  function play() {
    dailyGame(day)?.resume();
    router.go(day === now ? { screen: 'daily' } : { screen: 'daily', day });
  }
</script>

<Scene fluid>
  {#snippet mark()}<Logo />{/snippet}

  {#snippet panel()}
    <Panel hero={dailyText.title} heroRole="heading" size="large">
      <div>{dailyText.streak(streak.length)} {dailyText.joker(savedOn)}</div>
    </Panel>
  {/snippet}

  {#snippet slab()}<MonthGrid bind:month bind:day {now} forgiven={streak.forgiven} />{/snippet}

  {#snippet deck()}
    <Actions>
      {#if isSolved && !isStarted}
        <Pill large disabled>{dailyText.isSolved(day)}</Pill>
      {:else}
        <Pill large main onclick={play}>{dailyText.open(day, day === now, verb)}</Pill>
      {/if}
    </Actions>
  {/snippet}

  {#snippet side()}<Medal {month} />{/snippet}

  {#snippet corner()}
    <RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
    <AccountButton />
    <ThemeButton />
  {/snippet}
</Scene>
