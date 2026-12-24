<script lang="ts">
  import ToolButton from '../../components/ToolButton.svelte';
  import { SHORTCUTS } from '../../play/keyboard';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { text } from '../../text/es';

  let { game }: { game: SoloGame } = $props();

  const isPlaying = $derived(game.phase === 'playing');
  const hintLabel = $derived(game.hintsLeft === null ? text.hint : text.hintsLeft(game.hintsLeft));
</script>

<div
  class={['tools', { away: game.isOver }]}
  inert={game.isOver}
  role="toolbar"
  aria-label={text.tools}
>
  <ToolButton
    icon="hint"
    shortcut={SHORTCUTS.hint}
    label={hintLabel}
    disabled={!isPlaying || !game.canHint}
    onclick={() => game.requestHint()}
  />
  <ToolButton
    icon="notes"
    shortcut={SHORTCUTS.notes}
    title={text.notesTip}
    label={text.notes}
    pressed={game.noting}
    disabled={!isPlaying}
    onclick={() => game.toggleNoting()}
  />
  <ToolButton
    icon="erase"
    shortcut={SHORTCUTS.erase}
    label={text.erase}
    disabled={!isPlaying || !game.canErase}
    onclick={() => game.erase()}
  />
  <ToolButton
    icon="undo"
    shortcut={SHORTCUTS.undo}
    label={text.undo}
    disabled={!isPlaying || !game.view.canUndo}
    onclick={() => game.undo()}
  />
</div>

<style>
  .tools {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: calc(16 * var(--u));
    transition:
      opacity 0.4s ease,
      transform 0.5s var(--glide);
  }

  .away {
    opacity: 0;
    transform: translateX(calc(24 * var(--u)));
  }

  :global([data-layout='tall']) {
    .tools {
      flex: 1;
      flex-direction: row;
      justify-content: space-between;
    }
  }

  :global([data-layout~='phone']) .tools {
    display: grid;
    grid-template: repeat(2, 1fr) / repeat(2, 1fr);
    gap: 0;
  }

  :global([data-layout~='upright']) .tools {
    align-self: center;
    width: calc(100% - 3 * var(--key) - 10 * var(--u));
    height: calc(3 * var(--key));
  }

  :global([data-layout~='turned']) .tools {
    height: calc(200 * var(--u));
  }
</style>
