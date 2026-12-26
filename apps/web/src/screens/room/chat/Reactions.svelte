<script lang="ts">
  import type { Reaction } from '@sudoku/model';

  import { REACTIONS, text } from '../../../text';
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
    display: grid;
    flex: none;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: calc(6 * var(--u));
  }

  button {
    display: grid;
    place-items: center;
    height: max(44px, calc(56 * var(--u)));
    border-radius: calc(20 * var(--u));
    background: var(--chip);
    font-size: max(20px, calc(28 * var(--u)));
    line-height: 1;
    transition:
      background 0.2s ease,
      scale 0.2s ease;
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip-lit);
    }
  }

  button:active {
    scale: 0.9;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) button {
    height: max(44px, calc(50 * var(--u)));
    border-radius: calc(16 * var(--u));
    font-size: max(22px, calc(25 * var(--u)));
  }
</style>
