<script lang="ts">
  import type { Snippet } from 'svelte';

  import Slab from './Slab.svelte';

  interface Props {
    mark?: Snippet;
    panel: Snippet;
    strip?: Snippet;
    slab?: Snippet;
    deck?: Snippet;
    side?: Snippet;
    corner: Snippet;
    fluid?: boolean;
    under?: number;
    gathered?: boolean;
  }

  let {
    mark,
    panel,
    strip,
    slab,
    deck,
    side,
    corner,
    fluid = false,
    under = 100,
    gathered = false,
  }: Props = $props();
</script>

<main class={{ fluid, gathered }} style:--under={under}>
  <div class="mark">{@render mark?.()}</div>
  <div class="panel">{@render panel()}</div>
  <div class="stage">
    {#if slab}
      <div class="frame"><Slab>{@render slab()}</Slab></div>
    {/if}
    <div class="deck">{@render deck?.()}</div>
  </div>
  <div class="flank">
    <div class="strip">{@render strip?.()}</div>
    <div class="side">{@render side?.()}</div>
  </div>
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

  .flank {
    --part: flank;

    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    height: calc(792 * var(--u));
    margin-left: calc(40 * var(--u));
  }

  .strip {
    --part: strip;

    display: contents;
  }

  .side {
    --part: side;

    display: contents;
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
    z-index: 2;
    top: calc(40 * var(--u));
    right: calc(64 * var(--u));
    display: flex;
    gap: calc(8 * var(--u));
  }

  :global([data-layout='tall']) {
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

    .flank {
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

  :global([data-layout~='phone']) {
    main {
      --key: min(calc(87 * var(--u)), calc(100cqw / 3), calc(100cqh / 3));

      align-items: stretch;
      padding: var(--top) var(--right) var(--bottom) var(--left);
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      transition: --under 0.45s var(--glide);
    }

    .panel {
      grid-area: panel;
      max-width: none;
    }

    .panel:empty {
      height: calc(150 * var(--u));
    }

    .stage,
    .flank {
      display: contents;
    }

    .strip {
      display: block;
      grid-area: strip;
      min-width: 0;
    }

    .frame {
      grid-area: slab;
      display: grid;
      place-items: center;
      container-type: size;
    }

    main:not(.fluid) .frame > :global(.slab) {
      --square: min(100cqw, 100cqh);
      --u: calc(var(--square) / 684);

      width: var(--square);
      height: var(--square);
      border-radius: calc(48 * var(--u));
    }

    .fluid .frame > :global(.slab) {
      width: 100%;
      height: 100%;
      border-radius: calc(32 * var(--u));
    }

    .side,
    .deck {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      min-width: 0;
    }

    .deck {
      place-items: end stretch;
      height: auto;
      pointer-events: none;
    }

    .deck > :global(*) {
      pointer-events: auto;
    }

    .side > :global(*) {
      grid-area: 1 / 1;
    }

    .mark {
      top: calc(var(--top) + 6 * var(--u));
      left: calc(var(--left) + 15 * var(--u));
      width: calc(45 * var(--u));
    }

    .corner {
      top: var(--top);
      right: var(--right);
      gap: 0;
    }
  }

  :global([data-layout~='upright']) {
    main {
      grid-template:
        'panel' auto
        'strip' auto
        'slab' minmax(0, calc(100vw - 30 * var(--u)))
        'under' minmax(calc(var(--under) * var(--u)), 1fr) / minmax(0, 1fr);
    }

    main.fluid {
      grid-template:
        'panel' auto
        'strip' auto
        'slab' minmax(0, 1fr)
        'side' auto
        'deck' auto / minmax(0, 1fr);
    }

    main:not(.fluid) :is(.side, .deck) {
      grid-area: under;
      margin-top: calc(16 * var(--u));
      container-type: size;
    }

    .fluid .side {
      grid-area: side;
    }

    .fluid .deck {
      grid-area: deck;
      margin-top: calc(18 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    main {
      --board: min(calc(100dvh - 40 * var(--u)), calc(100vw - 460 * var(--u)));

      grid-template:
        'panel slab deck' auto
        'strip slab deck' auto
        'side slab deck' minmax(0, 1fr) / minmax(0, 1fr) var(--board) minmax(0, 1fr);
      column-gap: calc(24 * var(--u));
      padding-block: calc(16 * var(--u));
    }

    main.fluid {
      grid-template:
        'panel slab strip' minmax(0, 1fr)
        'panel slab side' auto
        'panel deck side' auto / minmax(0, 1fr) min(
          calc(500 * var(--u)),
          calc(100vw - 430 * var(--u))
        )
        minmax(0, 1fr);
    }

    .side {
      grid-area: side;
      align-items: end;
    }

    .deck {
      grid-area: deck;
      margin-top: var(--bar);
      container-type: size;
    }

    .gathered {
      --key: min(
        calc(87 * var(--u)),
        calc(100cqw / 3),
        calc((100cqh - var(--tools, max(84px, calc(110 * var(--u))))) / 3)
      );
    }

    .gathered .side {
      grid-area: deck;
      margin-top: var(--bar);
    }

    .gathered .deck > :global(.keypad) {
      align-self: start;
    }

    .deck > :global(.actions) {
      flex-direction: column;
    }

    .fluid .deck {
      margin-top: calc(14 * var(--u));
      container-type: normal;
    }

    .fluid .deck > :global(.actions) {
      flex-direction: row;
    }

    .fluid :is(.strip, .side) {
      display: grid;
      grid-area: 1 / 3 / 4 / 4;
      align-items: end;

      &:empty {
        display: none;
      }
    }

    .panel {
      container-type: inline-size;
    }

    .deck > :global(.companion) {
      align-self: start;
    }
  }
</style>
