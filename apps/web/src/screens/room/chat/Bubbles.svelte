<script lang="ts">
  import { flip } from 'svelte/animate';

  import { rise } from '../../../components/transitions';
  import type { Room } from '../../../room/room.svelte';
  import ReactionFace from './ReactionFace.svelte';

  let { room }: { room: Room } = $props();
</script>

<div class="bubbles" aria-live="polite">
  {#each room.talk.bubbles as { key, player, name, text, reaction } (key)}
    <div
      class={['bubble', { reaction }]}
      animate:flip={{ duration: 240 }}
      transition:rise={{ duration: 280 }}
    >
      <b style:color={room.teams.tintOfPlayer(player)}>{name}</b>
      {#if reaction}<ReactionFace {reaction} />{:else}<p>{text}</p>{/if}
    </div>
  {/each}
</div>

<style>
  .bubbles {
    position: fixed;
    z-index: 3;
    top: calc(106 * var(--u));
    right: calc(64 * var(--u));
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: calc(8 * var(--u));
    max-width: max(230px, calc(290 * var(--u)));
    pointer-events: none;
  }

  .bubble {
    padding: calc(10 * var(--u)) calc(18 * var(--u));
    border-radius: calc(24 * var(--u));
    background: var(--sheet-solid);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair),
      0 calc(14 * var(--u)) calc(34 * var(--u)) var(--shade);
  }

  .reaction {
    display: flex;
    align-items: center;
    gap: calc(10 * var(--u));
    font-size: max(26px, calc(34 * var(--u)));
  }

  b {
    display: block;
    font-size: max(12px, calc(15 * var(--u)));
    font-weight: 650;
    line-height: 1.3;
  }

  p {
    display: -webkit-box;
    margin: 0;
    overflow: hidden;
    font-size: max(14px, calc(18 * var(--u)));
    line-height: 1.3;
    overflow-wrap: anywhere;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
  }

  :global([data-layout='tall']) .bubbles {
    top: calc(92 * var(--u));
    right: calc(28 * var(--u));
  }

  :global([data-layout~='phone']) {
    .bubbles {
      top: calc(var(--top) + var(--bar) + 4 * var(--u));
      right: var(--right);
      max-width: calc(300 * var(--u));
    }

    b {
      font-size: max(12px, calc(17 * var(--u)));
    }

    p {
      font-size: max(14px, calc(20 * var(--u)));
    }
  }

  :global([data-layout~='phone']) .bubble:nth-last-child(n + 3) {
    display: none;
  }

  :global([data-layout~='turned']) .bubbles {
    top: auto;
    right: auto;
    bottom: var(--bottom);
    left: var(--left);
    align-items: flex-start;
    max-width: calc(220 * var(--u));
  }
</style>
