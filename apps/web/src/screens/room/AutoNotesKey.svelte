<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { SHORTCUTS } from '../../play/keyboard';
  import type { Match } from '../../room/match.svelte';
  import { text } from '../../text';

  let { match }: { match: Match } = $props();
</script>

<button
  aria-label={text.autoNotes}
  aria-keyshortcuts={SHORTCUTS.autoNotes.keys}
  disabled={match.phase !== 'playing' || !match.hasBlanks}
  onclick={() => match.fillNotes()}
>
  <Icon name="autoNotes" size={30} />
</button>

<style>
  button:disabled > :global(svg) {
    opacity: 0.42;
  }
</style>
