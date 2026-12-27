<script lang="ts">
  import type { RacedGame } from '../../challenge/raced-game.svelte';
  import { OWN_COLOR } from '../../room/teams';
  import { challengeText, text } from '../../text';
  import Ranking from '../room/rivals/Ranking.svelte';
  import type { RivalSide } from '../room/rivals/side';

  const RIVAL_COLOR = 1;

  let { game }: { game: RacedGame } = $props();

  const total = $derived(game.rival.race.pace.length);
  const sides = $derived.by(() => {
    const isBehind = game.lead < 0;
    const own = sideOf(OWN_COLOR, text.you, game.solved, isBehind ? 2 : 1);
    const rival = sideOf(
      RIVAL_COLOR,
      game.rival.name ?? challengeText.recording,
      game.rivalCells.length,
      isBehind ? 1 : 2,
    );
    return isBehind ? [rival, own] : [own, rival];
  });

  function sideOf(color: number, name: string, solved: number, place: number): RivalSide {
    return {
      id: color,
      name,
      color,
      players: [],
      isMine: color === OWN_COLOR,
      isAway: false,
      place,
      value: text.progress(solved, total),
      share: solved / total,
      note: solved === total ? challengeText.hasFinished : '',
    };
  }
</script>

<Ranking {sides} label={text.rivals} />
