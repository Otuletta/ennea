<script lang="ts">
  import { monthOf } from '../../daily/calendar';
  import type { DailyGame } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import { dailyText } from '../../text';
  import DayStage from './DayStage.svelte';

  let { game }: { game: DailyGame } = $props();

  const month = $derived(monthOf(game.day));
</script>

{#if game.isLate}
  <DayStage value={dailyRecord.solvedIn(month)} caption={dailyText.outOf(month)} />
{:else}
  <DayStage value={game.streak} caption={dailyText.inARow(game.streak)} day={game.day} />
{/if}
