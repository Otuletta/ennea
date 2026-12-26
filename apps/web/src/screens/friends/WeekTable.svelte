<script lang="ts">
  import Scoreboard, { type ScoreboardRow } from '../../components/Scoreboard.svelte';
  import { colorOf } from '../../friends/color';
  import type { Week } from '../../friends/week.svelte';
  import { OWN_COLOR } from '../../room/teams';
  import { numeral, text, weekText } from '../../text';

  let { week }: { week: Week } = $props();

  const table = $derived(week.view?.table ?? []);
  const most = $derived(Math.max(1, ...table.map(({ points }) => points)));
  const rows: ScoreboardRow[] = $derived(
    table.map(({ id, name, points, isYou }) => ({
      id,
      color: isYou ? OWN_COLOR : colorOf(id),
      name: isYou ? text.you : name || text.nameless,
      score: numeral(points),
      share: points / most,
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
