<script lang="ts">
  import ToolButton from '../../components/ToolButton.svelte';
  import Tools from '../../components/Tools.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { SHORTCUTS } from '../../play/keyboard';
  import type { SessionGame } from '../../play/session-game.svelte';
  import { text } from '../../text';

  let { game }: { game: SessionGame } = $props();

  const isPlaying = $derived(game.phase === 'playing');
  const hintLabel = $derived(game.hintsLeft === null ? text.hint : text.hintsLeft(game.hintsLeft));
</script>

<Tools>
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
    label={text.autoNotesShort}
    name={text.autoNotes}
    disabled={!isPlaying || !game.hasBlanks}
    onclick={() => game.fillNotes()}
  />
  {#if !layout.isStacked}
    <ToolButton
      icon="erase"
      shortcut={SHORTCUTS.erase}
      label={text.erase}
      disabled={!isPlaying || !game.canErase}
      onclick={() => game.erase()}
    />
  {/if}
  <ToolButton
    bare
    icon="undo"
    shortcut={SHORTCUTS.undo}
    label={text.undo}
    disabled={!isPlaying || !game.view.canUndo}
    onclick={() => game.undo()}
  />
  <ToolButton
    bare
    icon="redo"
    shortcut={SHORTCUTS.redo}
    label={text.redo}
    disabled={!isPlaying || !game.view.canRedo}
    onclick={() => game.redo()}
  />
</Tools>
