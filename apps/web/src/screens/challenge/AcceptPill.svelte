<script lang="ts">
  import type { Challenge } from '../../challenge/challenge.svelte';
  import Pill from '../../components/Pill.svelte';
  import { challengeText, text } from '../../text';

  interface Props {
    challenge: Challenge;
    whole?: boolean;
    onaccept: () => void;
  }

  let { challenge, whole, onaccept }: Props = $props();
</script>

<Pill main {whole} onclick={onaccept}>
  {challenge.game ? text.continueGame : challengeText.accept}
</Pill>
