<script lang="ts">
  import { SHORTCUTS } from '../../play/keyboard';
  import { powersText, rulesText, text } from '../../text';

  const keys = $derived([
    ['1–9', rulesText.place],
    ['⇧ 1–9', rulesText.jot],
    ['← ↑ ↓ →', rulesText.move],
    [SHORTCUTS.notes.shown, text.notes],
    [SHORTCUTS.autoNotes.shown, text.autoNotes],
    [SHORTCUTS.hint.shown, text.hint],
    [SHORTCUTS.erase.shown, text.erase],
    [SHORTCUTS.undo.shown, text.undo],
    [SHORTCUTS.redo.shown, text.redo],
    [SHORTCUTS.chat.shown, text.chat],
    [SHORTCUTS.power.shown, powersText.power],
    [rulesText.space, text.ping],
  ]);
</script>

<dl>
  {#each keys as [shown, action] (action)}
    <div>
      <dt><kbd>{shown}</kbd></dt>
      <dd>{action}</dd>
    </div>
  {/each}
</dl>

<style>
  dl {
    display: grid;
    grid-template-rows: repeat(6, auto);
    grid-auto-flow: column;
    justify-content: start;
    gap: calc(8 * var(--u)) calc(28 * var(--u));
    margin: calc(16 * var(--u)) 0 0;
    font-size: max(13px, calc(20 * var(--u)));
    line-height: 1.3;
    white-space: nowrap;
  }

  div {
    display: grid;
    grid-template-columns: calc(96 * var(--u)) auto;
    align-items: baseline;
  }

  dd {
    margin: 0;
  }

  kbd {
    font: inherit;
    color: var(--soft);
  }

  :global([data-layout='tall']) dl {
    grid-template-rows: repeat(4, auto);
    justify-content: space-between;
    gap: calc(4 * var(--u)) calc(20 * var(--u));
    margin-top: calc(8 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
  }

  :global([data-layout='tall']) div {
    grid-template-columns: calc(80 * var(--u)) auto;
  }
</style>
