<script lang="ts">
  import type { Reaction } from '@sudoku/model';

  import { REACTIONS, text } from '../../../text/es';
  import ReactionFace from './ReactionFace.svelte';

  let { onpick }: { onpick: (reaction: Reaction) => void } = $props();

  const all = Object.keys(REACTIONS) as Reaction[];
</script>

<div role="group" aria-label={text.reactions}>
  {#each all as reaction (reaction)}
    <button title={REACTIONS[reaction].name} onclick={() => onpick(reaction)}>
      <ReactionFace {reaction} />
    </button>
  {/each}
</div>

<style>
  div {
    display: flex;
    justify-content: space-between;
  }

  button {
    display: grid;
    flex: 0 1 max(44px, calc(50 * var(--u)));
    place-items: center;
    height: max(44px, calc(50 * var(--u)));
    border-radius: 50%;
    font-size: max(22px, calc(27 * var(--u)));
    transition:
      background 0.2s ease,
      transform 0.28s var(--bounce);
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip);
      transform: scale(1.16);
    }
  }

  button:active {
    transform: scale(0.9);
  }

  :global([data-layout~='phone']) {
    button {
      flex: 0 1 calc(66 * var(--u));
      height: max(46px, calc(66 * var(--u)));
      font-size: max(26px, calc(38 * var(--u)));
    }
  }
</style>
