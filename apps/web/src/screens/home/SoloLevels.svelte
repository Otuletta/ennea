<script lang="ts">
  import Choices from '../../components/Choices.svelte';
  import type { Level } from '../../engine';
  import { router } from '../../navigation/router.svelte';
  import { startGame } from '../../solo/current-game.svelte';
  import { LEVELS, LEVEL_DETAILS, text } from '../../text/es';

  const ITEMS = Object.entries(LEVELS).map(([id, title]) => ({ id: id as Level, title }));

  let current = $state(2);

  function play(level: Level) {
    startGame(level);
    router.go({ screen: 'solo' });
  }
</script>

<Choices items={ITEMS} label={text.levels} bind:current onpick={({ id }) => play(id)}>
  {#snippet detail({ id })}{LEVEL_DETAILS[id]}{/snippet}
</Choices>
