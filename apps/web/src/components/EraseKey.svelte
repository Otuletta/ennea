<script lang="ts">
  import type { SessionGame } from '../play/session-game.svelte';
  import { SHORTCUTS } from '../play/keyboard';
  import { text } from '../text';
  import Icon from './Icon.svelte';

  let { game }: { game: SessionGame } = $props();
</script>

<button
  aria-label={text.erase}
  aria-keyshortcuts={SHORTCUTS.erase.keys}
  disabled={game.phase !== 'playing' || !game.canErase}
  onclick={() => game.erase()}
>
  <Icon name="erase" size={32} />
</button>

<style>
  button:disabled > :global(svg) {
    opacity: 0.42;
  }
</style>
