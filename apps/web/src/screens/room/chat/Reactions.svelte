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
    display: flex;
    flex: none;
    justify-content: space-between;
  }

  button {
    display: grid;
    place-items: center;
    width: max(40px, calc(48 * var(--u)));
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--chip);
    font-size: max(20px, calc(24 * var(--u)));
    line-height: 1;
    transition:
      background 0.2s ease,
      scale 0.3s var(--bounce);
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip-lit);
      scale: 1.08;
    }
  }

  button:active {
    scale: 0.9;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) button {
    width: max(46px, calc(52 * var(--u)));
    font-size: max(23px, calc(26 * var(--u)));
  }
</style>
