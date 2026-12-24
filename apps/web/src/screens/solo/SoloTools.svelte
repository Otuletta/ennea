<script lang="ts">
  import ToolButton from '../../components/ToolButton.svelte';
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
    label={hintLabel}
    disabled={!isPlaying || !game.canHint}
    onclick={() => game.requestHint()}
  />
  <ToolButton
    icon="notes"
    label={text.notes}
    pressed={game.noting}
    disabled={!isPlaying}
    onclick={() => game.toggleNoting()}
  />
  <ToolButton
    icon="erase"
    label={text.erase}
    disabled={!isPlaying || !game.canErase}
    onclick={() => game.erase()}
  />
  <ToolButton
    icon="undo"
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

  @media (max-aspect-ratio: 11/10) {
    .tools {
      flex: 1;
      flex-direction: row;
      justify-content: space-between;
    }
  }
</style>
