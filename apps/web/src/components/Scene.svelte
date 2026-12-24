<script lang="ts">
  import type { Snippet } from 'svelte';

  import Slab from './Slab.svelte';

  interface Props {
    mark?: Snippet;
    panel: Snippet;
    slab: Snippet;
    deck: Snippet;
    side?: Snippet;
    corner: Snippet;
  }

  let { mark, panel, slab, deck, side, corner }: Props = $props();
</script>

<main>
  <div class="mark">{@render mark?.()}</div>
  <div class="panel">{@render panel()}</div>
  <div class="stage">
    <Slab>{@render slab()}</Slab>
    <div class="deck">{@render deck()}</div>
  </div>
  <div class="side">{@render side?.()}</div>
  <div class="corner">{@render corner()}</div>
</main>

<style>
  main {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    height: 100dvh;
    padding: 0 calc(64 * var(--u));
  }

  .panel {
    --part: panel;

    position: relative;
    z-index: 1;
    max-width: calc(284 * var(--u));
  }

  .stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(30 * var(--u));
  }

  .deck {
    --part: deck;

    position: relative;
    display: grid;
    place-items: center;
    height: calc(78 * var(--u));
  }

  .deck > :global(*) {
    grid-area: 1 / 1;
  }

  .side {
    --part: side;

    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    height: calc(792 * var(--u));
    margin-left: calc(40 * var(--u));
  }

  .mark {
    --part: mark;

    position: absolute;
    top: calc(44 * var(--u));
    left: calc(64 * var(--u));
    width: calc(46 * var(--u));
  }

  .corner {
    --part: corner;

    position: absolute;
    top: calc(40 * var(--u));
    right: calc(64 * var(--u));
    display: flex;
    gap: calc(8 * var(--u));
  }

  @media (max-aspect-ratio: 11/10) {
    main {
      grid-template-columns: auto;
      align-content: center;
      justify-content: center;
      gap: calc(34 * var(--u));
      padding: 0;
    }

    .panel {
      max-width: none;
    }

    .side {
      flex-direction: row;
      gap: calc(28 * var(--u));
      width: calc(684 * var(--u));
      height: auto;
      min-height: calc(100 * var(--u));
      margin: 0;
    }

    .mark {
      top: calc(28 * var(--u));
      left: calc(28 * var(--u));
    }

    .corner {
      top: calc(24 * var(--u));
      right: calc(28 * var(--u));
    }
  }
</style>
