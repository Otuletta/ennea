<script lang="ts">
  import Scoreboard, { type ScoreboardRow } from '../../components/Scoreboard.svelte';
  import type { Week } from '../../friends/week.svelte';
  import { numeral, text } from '../../text/es';
  import { weekText } from '../../text/week';

  let { week }: { week: Week } = $props();

  const table = $derived(week.view?.table ?? []);
  const rows: ScoreboardRow[] = $derived(
    table.map(({ id, name, points, games, isYou }) => ({
      id,
      place: points === 0 ? null : table.filter((other) => other.points > points).length + 1,
      name: isYou ? text.you : name || text.nameless,
      detail: weekText.games(games),
      score: numeral(points),
      isYours: isYou,
    })),
  );

  $effect(() => void week.load());

  function lookAgain() {
    if (!document.hidden) void week.load();
  }
</script>

<svelte:document onvisibilitychange={lookAgain} />

{#if week.view}<Scoreboard {rows} label={weekText.table} />{/if}
