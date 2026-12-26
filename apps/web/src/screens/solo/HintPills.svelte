<script lang="ts">
  import type { Snippet } from 'svelte';

  import Pill from '../../components/Pill.svelte';
  import type { Hint } from '../../engine';
  import type { SessionGame } from '../../play/session-game.svelte';
  import { text } from '../../text/es';
  import { explain } from '../../text/lessons';

  interface Props {
    game: SessionGame;
    hint: Hint;
    large?: boolean;
    children?: Snippet;
  }

  let { game, hint, large = false, children }: Props = $props();
</script>

<Pill main {large} onclick={() => game.followHint()}>{explain(hint).action}</Pill>
{#if children}
  {@render children()}
{:else}
  <Pill {large} onclick={() => game.dismissHint()}>{text.close}</Pill>
{/if}
