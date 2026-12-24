<script lang="ts">
  import type { Game } from '../game/game.svelte';
  import { text } from '../text/es';
  import Icon from './Icon.svelte';

  let { game }: { game: Game } = $props();

  const isPlaying = $derived(game.view.status === 'playing');
  const hintLabel = $derived(game.hintsLeft === null ? text.hint : text.hintsLeft(game.hintsLeft));
</script>

<div
  class={['tools', { away: game.isOver }]}
  inert={game.isOver}
  role="toolbar"
  aria-label={text.tools}
>
  <button disabled={!isPlaying || !game.canHint} onclick={() => game.requestHint()}>
    <span>{hintLabel}</span><i><Icon name="hint" /></i>
  </button>
  <button
    class={{ on: game.noting }}
    aria-pressed={game.noting}
    disabled={!isPlaying}
    onclick={() => game.toggleNoting()}
  >
    <span>{text.notes}</span><i><Icon name="notes" /></i>
  </button>
  <button disabled={!isPlaying || !game.canErase} onclick={() => game.erase()}>
    <span>{text.erase}</span><i><Icon name="erase" /></i>
  </button>
  <button disabled={!isPlaying || !game.view.canUndo} onclick={() => game.undo()}>
    <span>{text.undo}</span><i><Icon name="undo" /></i>
  </button>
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

  button {
    display: flex;
    align-items: center;
    gap: calc(16 * var(--u));
    border-radius: calc(30 * var(--u));
    font-size: max(13px, calc(17 * var(--u)));
    color: var(--soft);
    transition:
      color 0.2s ease,
      opacity 0.3s ease;
  }

  i {
    display: grid;
    place-items: center;
    width: max(40px, calc(54 * var(--u)));
    height: max(40px, calc(54 * var(--u)));
    border-radius: 50%;
    background: var(--chip);
    color: var(--ink);
    box-shadow: inset 0 1px 0 var(--hair);
    transition:
      background 0.25s ease,
      color 0.25s ease,
      transform 0.28s var(--bounce);
  }

  button:enabled:hover,
  .on {
    color: var(--ink);
  }

  button:enabled:hover i {
    transform: scale(1.07);
  }

  button:enabled:active i {
    transform: scale(0.94);
  }

  .on i {
    background: var(--lens);
    color: var(--lens-ink);
  }

  button:disabled {
    opacity: 0.38;
  }

  @media (max-aspect-ratio: 11/10) {
    .tools {
      flex-direction: row;
      justify-content: space-between;
    }

    button {
      flex-direction: column-reverse;
      gap: calc(8 * var(--u));
      width: calc(150 * var(--u));
    }
  }
</style>
