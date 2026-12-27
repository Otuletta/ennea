<script lang="ts">
  import ToolButton from '../../components/ToolButton.svelte';
  import Tools from '../../components/Tools.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { SHORTCUTS } from '../../play/keyboard';
  import type { SessionGame } from '../../play/session-game.svelte';
  import { text } from '../../text';

  let { game }: { game: SessionGame } = $props();

  const isPlaying = $derived(game.phase === 'playing');
</script>

<Tools>
  <ToolButton
    icon="hint"
    shortcut={SHORTCUTS.hint}
    label={text.hint}
    name={game.hintsLeft === null ? text.hint : text.hintsLeft(game.hintsLeft)}
    amount={game.hintsLeft ?? undefined}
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
    label={layout.name === 'wide' ? text.autoNotes : text.autoNotesShort}
    name={text.autoNotes}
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
</Tools>
