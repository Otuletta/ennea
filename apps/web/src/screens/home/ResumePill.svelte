<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { rise } from '../../components/transitions';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { LEVELS, clock, text } from '../../text/es';

  let { game, onresume }: { game: SoloGame; onresume: () => void } = $props();
</script>

<button onclick={onresume} in:rise|global={{ delay: 260 }}>
  <i><Icon name="play" size={18} /></i>
  <span>{text.continueGame}</span>
  <small>{LEVELS[game.view.level]}, {clock(game.seconds)}</small>
</button>

<style>
  button {
    display: flex;
    align-items: center;
    gap: calc(12 * var(--u));
    height: max(44px, calc(56 * var(--u)));
    padding: 0 calc(26 * var(--u)) 0 calc(9 * var(--u));
    border-radius: calc(40 * var(--u));
    background: var(--glass);
    backdrop-filter: blur(26px) saturate(1.3);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair);
    font-size: max(14px, calc(20 * var(--u)));
    font-weight: 550;
    white-space: nowrap;
  }

  i {
    display: grid;
    place-items: center;
    width: max(28px, calc(38 * var(--u)));
    height: max(28px, calc(38 * var(--u)));
    border-radius: 50%;
    background: var(--mark-accent);
    color: var(--lens-ink);
    transition: transform 0.35s var(--bounce);
  }

  i :global(path) {
    fill: currentColor;
  }

  small {
    font-size: inherit;
    font-weight: 450;
    color: var(--soft);
  }

  @media (hover: hover) {
    button:hover i {
      transform: scale(1.1);
    }
  }
</style>
