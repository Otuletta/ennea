<script lang="ts">
  import type { RacedGame } from '../../challenge/raced-game.svelte';
  import RivalRope from '../../components/RivalRope.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { challengeText, text } from '../../text';

  let { game }: { game: RacedGame } = $props();

  const total = $derived(game.rival.race.pace.length);
  const solved = $derived(game.rivalCells.length);
</script>

<section aria-label={text.rivals}>
  <RivalRope
    color={1}
    name={game.rival.name ?? challengeText.recording}
    loose={solved / total}
    detail={solved === total ? challengeText.hasFinished : text.progress(solved, total)}
    note={layout.isStacked ? challengeText.lead(game.lead) : undefined}
  />
</section>

<style>
  section {
    display: grid;
    align-content: center;
    height: 100%;
  }
</style>
