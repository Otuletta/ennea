<script lang="ts">
  import { recordedGame } from '../../challenge/recorded';
  import Pill from '../../components/Pill.svelte';
  import { router } from '../../navigation/router.svelte';
  import { text } from '../../text/es';
  import SoloScreen from '../solo/SoloScreen.svelte';

  const game = recordedGame();

  const search = () => router.go({ screen: 'search' });

  $effect(() => {
    if (!game) router.replace({ screen: 'search' });
  });
</script>

{#if game}
  <SoloScreen {game}>
    {#snippet onward()}<Pill large main onclick={search}>{text.findMatch}</Pill>{/snippet}
  </SoloScreen>
{/if}
