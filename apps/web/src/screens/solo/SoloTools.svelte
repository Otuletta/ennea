<script lang="ts">
  import ToolButton from '../../components/ToolButton.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { SHORTCUTS } from '../../play/keyboard';
  import type { SessionGame } from '../../play/session-game.svelte';
  import { text } from '../../text/es';

  let { game }: { game: SessionGame } = $props();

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
    icon="autoNotes"
    shortcut={SHORTCUTS.autoNotes}
    title={text.autoNotesTip}
    label={layout.isTurned ? text.autoNotesShort : text.autoNotes}
    disabled={!isPlaying || !game.hasBlanks}
    onclick={() => game.fillNotes()}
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
  <ToolButton
    icon="redo"
    shortcut={SHORTCUTS.redo}
    label={text.redo}
    disabled={!isPlaying || !game.view.canRedo}
    onclick={() => game.redo()}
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
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: minmax(0, 1fr);
    gap: calc(5 * var(--u)) 0;
  }

  :global([data-layout~='upright']) .tools {
    align-self: center;
    width: calc(100% - 3 * var(--key) - 10 * var(--u));
    height: calc(3 * var(--key));
  }

  :global([data-layout~='turned']) .tools {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    height: 100%;
    max-height: calc(250 * var(--u));
    padding-top: calc(10 * var(--u));
  }
</style>
