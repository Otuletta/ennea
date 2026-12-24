<script lang="ts">
  import Pill from '../../components/Pill.svelte';
  import type { Hint } from '../../engine';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { text } from '../../text/es';
  import { explain } from '../../text/lessons';

  interface Props {
    game: SoloGame;
    hint: Hint;
    large?: boolean;
  }

  let { game, hint, large = false }: Props = $props();
</script>

<Pill main {large} onclick={() => game.followHint()}>{explain(hint).action}</Pill>
<Pill {large} onclick={() => game.dismissHint()}>{text.close}</Pill>
