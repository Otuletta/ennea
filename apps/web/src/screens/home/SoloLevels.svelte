<script lang="ts">
  import LevelChoices from '../../components/LevelChoices.svelte';
  import type { Level } from '../../engine';
  import { router } from '../../navigation/router.svelte';
  import { startGame } from '../../solo/current-game.svelte';

  function play(level: Level) {
    startGame(level);
    router.go({ screen: 'solo' });
  }
</script>

<LevelChoices first="medium" onpick={play} />
