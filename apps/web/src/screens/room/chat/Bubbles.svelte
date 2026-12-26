<script lang="ts">
  import { flip } from 'svelte/animate';

  import { rise } from '../../../components/transitions';
  import type { Room } from '../../../room/room.svelte';
  import { penOf } from '../../../ropes/colors';
  import ReactionFace from './ReactionFace.svelte';

  let { room, isInMatch }: { room: Room; isInMatch: boolean } = $props();
</script>

<div class={['bubbles', { match: isInMatch }]} data-said={isInMatch} aria-live="polite">
  {#each room.talk.bubbles as { key, player, name, text, reaction } (key)}
    <div class="bubble" animate:flip={{ duration: 240 }} transition:rise={{ duration: 280 }}>
      <b style:color={penOf(room.teams.colorOfPlayer(player))}>{name}</b>
      {#if reaction}<ReactionFace {reaction} />{:else}<p>{text}</p>{/if}
    </div>
  {/each}
</div>

<style>
  .bubbles {
    position: fixed;
    z-index: 3;
    top: calc(132 * var(--u));
    left: calc(50vw - 640 * var(--u));
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: calc(8 * var(--u));
    max-width: calc(440 * var(--u));
    pointer-events: none;
  }

  .bubble {
    display: flex;
    align-items: baseline;
    gap: 0.6em;
    max-width: 100%;
    padding: calc(9 * var(--u)) calc(22 * var(--u));
    border-radius: calc(26 * var(--u));
    background: var(--sheet);
    box-shadow: 0 calc(8 * var(--u)) calc(26 * var(--u)) var(--shade);
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.35;
  }

  b {
    flex: none;
    white-space: nowrap;
  }

  p {
    min-width: 0;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .match {
    top: calc(50dvh - 420 * var(--u));
    left: calc(50vw - 250 * var(--u));
    align-items: center;
    width: calc(680 * var(--u));
    max-width: none;
  }

  .match .bubble:not(:last-child) {
    display: none;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .bubbles {
    top: calc(var(--top) + 2 * var(--u));
    left: calc(76 * var(--u));
    align-items: center;
    width: calc(100vw - 140 * var(--u));
    max-width: none;

    & .bubble {
      padding: calc(9 * var(--u)) calc(16 * var(--u));
      font-size: max(14px, calc(15.5 * var(--u)));
    }

    & .bubble:not(:last-child) {
      display: none;
    }
  }

  :global([data-layout~='turned']) .bubbles {
    top: calc(68 * var(--u));
    left: calc(50vw - 372 * var(--u));
    align-items: flex-start;
    width: calc(176 * var(--u));

    & .bubble {
      flex-wrap: wrap;
      gap: 0 0.5em;
      padding: calc(8 * var(--u)) calc(14 * var(--u));
      border-radius: calc(18 * var(--u));
      font-size: max(13px, calc(14 * var(--u)));
    }

    & .bubble:not(:last-child) {
      display: none;
    }

    & p {
      display: -webkit-box;
      white-space: normal;
      overflow-wrap: anywhere;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
    }
  }
</style>
