<script lang="ts">
  import MiniBoard from '../../components/MiniBoard.svelte';
  import { rise } from '../../components/transitions';
  import { CELLS } from '../../play/cells';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { LEVELS, clock, text } from '../../text/es';

  let { game, onresume }: { game: SoloGame; onresume: () => void } = $props();

  const cellsOfKind = (kind: 'given' | 'filled') =>
    CELLS.filter((cell) => game.board[cell]!.kind === kind);
</script>

<button onclick={onresume} in:rise|global={{ delay: 260 }}>
  <div class="glass"><MiniBoard given={cellsOfKind('given')} solved={cellsOfKind('filled')} /></div>
  <span>{text.continueGame}</span>
  <small>{LEVELS[game.view.level]}, {clock(game.seconds)}</small>
</button>

<style>
  button {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    line-height: 1.3;
  }

  .glass {
    width: calc(196 * var(--u));
    margin-bottom: calc(18 * var(--u));
    padding: calc(20 * var(--u));
    border-radius: calc(30 * var(--u));
    background: var(--slab);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair),
      0 calc(24 * var(--u)) calc(50 * var(--u)) calc(-14 * var(--u)) var(--shade);
    transition: transform 0.4s var(--bounce);
  }

  button:hover .glass {
    transform: translateY(calc(-6 * var(--u)));
  }

  span {
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 500;
  }

  small {
    font-size: max(13px, calc(17 * var(--u)));
    color: var(--soft);
  }

  @media (max-aspect-ratio: 11/10) {
    button {
      display: grid;
      grid-template-columns: auto 1fr;
      column-gap: calc(24 * var(--u));
      text-align: left;
    }

    .glass {
      grid-row: span 2;
      width: calc(100 * var(--u));
      margin: 0;
      padding: calc(12 * var(--u));
      border-radius: calc(18 * var(--u));
    }

    small {
      align-self: start;
    }
  }
</style>
