<script lang="ts">
  import { untrack } from 'svelte';

  import { today } from '../../daily/calendar';
  import { dailyGame, hasDailyGame } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import { router } from '../../navigation/router.svelte';
  import { transition } from '../../theme/transition';
  import SoloScreen from '../solo/SoloScreen.svelte';
  import TodaysKnot from './TodaysKnot.svelte';

  let { day }: { day?: number } = $props();

  const isNew = untrack(
    () => day === undefined && !hasDailyGame(today()) && !dailyRecord.has(today()),
  );

  let game = $state.raw(isNew ? null : untrack(() => dailyGame(day)));

  $effect(() => {
    if (!isNew && !game) router.replace({ screen: 'calendar' });
  });

  function start() {
    transition('screen', () => (game = dailyGame()));
  }
</script>

{#if game}
  <SoloScreen {game} />
{:else if isNew}
  <TodaysKnot onplay={start} />
{/if}
