<script lang="ts">
  import Message from '../../components/Message.svelte';
  import Pill from '../../components/Pill.svelte';
  import type { Hint } from '../../engine';
  import type { SessionGame } from '../../play/session-game.svelte';
  import { explain, text } from '../../text';

  let { game, hint, fills = false }: { game: SessionGame; hint: Hint; fills?: boolean } = $props();

  const advice = $derived(explain(hint));
</script>

<Message title={advice.title} body={advice.body} {fills}>
  <Pill main onclick={() => game.followHint()}>{advice.action}</Pill>
  <Pill onclick={() => game.dismissHint()}>{text.close}</Pill>
</Message>
