<script lang="ts">
  import { untrack } from 'svelte';

  import { dailyGame } from '../../daily/daily-game.svelte';
  import { router } from '../../navigation/router.svelte';
  import SoloScreen from '../solo/SoloScreen.svelte';

  let { day }: { day?: number } = $props();

  const game = untrack(() => dailyGame(day));

  $effect(() => {
    if (!game) router.replace({ screen: 'calendar' });
  });
</script>

{#if game}<SoloScreen {game} />{/if}
