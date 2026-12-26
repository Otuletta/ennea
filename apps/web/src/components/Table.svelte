<script lang="ts">
  import type { Snippet } from 'svelte';

  import { layout } from '../layout/layout.svelte';
  import Mark, { type Exit } from './Mark.svelte';

  interface Props {
    exit?: Exit;
    corner?: Snippet;
    rope?: Snippet;
    time: Snippet;
    score?: Snippet;
    status?: Snippet;
    rail?: Snippet;
    board: Snippet;
    low?: Snippet;
    message?: Snippet;
    backdrop?: Snippet;
  }

  let { exit, corner, rope, time, score, status, rail, board, low, message, backdrop }: Props =
    $props();

  const isNarrow = $derived(layout.isPhone || layout.isTall);
</script>

<main class={{ shared: rail, telling: message }}>
  {#if backdrop}<div class="backdrop">{@render backdrop()}</div>{/if}
  <div class="table">
    <header>
      <Mark {exit} />
      {#if layout.isStacked}
        <div class="clock">
          {@render time()}
          {#if rail}{@render score?.()}{/if}
        </div>
      {/if}
      <div class="corner">{@render corner?.()}</div>
    </header>

    <div class="figures">
      {#if rope}<div class="rope">{@render rope()}</div>{/if}
      <div class="counts">
        {#if !layout.isStacked}{@render time()}{/if}
        {#if !layout.isStacked || !rail}{@render score?.()}{/if}
        {@render status?.()}
        {#if isNarrow}{@render rail?.()}{/if}
      </div>
    </div>

    <div class="place"><div class="square">{@render board()}</div></div>
    <div class="low">{@render (message ?? low)?.()}</div>
    {#if rail && !isNarrow}<div class="rail">{@render rail()}</div>{/if}
  </div>
</main>

<style>
  main {
    --board: calc(756 * var(--u));
    --panel: calc(440 * var(--u));

    position: relative;
    height: 100dvh;
    overflow: clip;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  .shared {
    --board: calc(680 * var(--u));
    --panel: calc(336 * var(--u));
  }

  .backdrop {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .table {
    position: absolute;
    top: calc(50% - var(--board) / 2);
    left: calc(50% - 640 * var(--u));
    display: grid;
    grid-template:
      'head place rail' auto
      'figures place rail' minmax(0, 1fr)
      'low place rail' auto / var(--panel) var(--board) auto;
    justify-content: space-between;
    width: calc(1280 * var(--u));
    height: var(--board);
  }

  header {
    display: flex;
    grid-area: head;
    align-items: center;
    justify-content: space-between;
  }

  .corner {
    --part: corner;

    display: flex;
    margin-right: calc(-14 * var(--u));
  }

  .figures {
    --part: figures;

    position: relative;
    grid-area: figures;
    min-height: 0;
  }

  .rope {
    --gap: calc(50vw - 640 * var(--u) - 176 * var(--u));

    position: absolute;
    top: 50%;
    left: calc(-176 * var(--u));
    height: calc(300 * var(--u));
    translate: 0 -50%;
    mask-image: linear-gradient(to right, transparent, #000 clamp(0px, var(--gap), 130 * var(--u)));
  }

  .rope > :global(*) {
    height: 100%;
  }

  .shared .rope {
    left: calc(-150 * var(--u));
    height: calc(226 * var(--u));
    mask-image: linear-gradient(to right, transparent, #000 20%);
  }

  .counts {
    position: absolute;
    top: 50%;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: calc(4 * var(--u));
    translate: 0 -50%;
  }

  .place {
    --part: place;

    grid-area: place;
    display: grid;
    place-items: center;
  }

  .square {
    --b: calc(var(--board) / 9);

    position: relative;
    width: var(--board);
    height: var(--board);
  }

  .low {
    --part: low;

    position: relative;
    display: grid;
    grid-area: low;
    grid-template-columns: minmax(0, 1fr);
    align-content: end;
    min-height: calc(384 * var(--u));
  }

  .rail {
    --part: rail;

    position: relative;
    grid-area: rail;
    width: calc(156 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    main {
      --board: min(
        calc(100vw - 20 * var(--u)),
        calc(100dvh - var(--top) - var(--bottom) - 350 * var(--u))
      );
      --panel: calc(100vw - 20 * var(--u));
    }

    .table {
      top: var(--top);
      right: calc(10 * var(--u));
      bottom: var(--bottom);
      left: calc(10 * var(--u));
      grid-template:
        'head' auto
        'place' auto
        'figures' minmax(0, 1fr)
        'low' auto / minmax(0, 1fr);
      width: auto;
      height: auto;
    }

    header {
      margin-bottom: calc(8 * var(--u));
      padding: 0 calc(4 * var(--u));
    }

    .clock {
      position: absolute;
      left: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      translate: -50%;
    }

    .corner {
      margin-right: calc(-8 * var(--u));
    }

    .rope,
    .shared .rope {
      left: calc(-10 * var(--u));
      height: min(100%, calc(158 * var(--u)));
      translate: -31% -50%;
      mask-image: none;
    }

    .shared .rope {
      height: min(100%, calc(118 * var(--u)));
    }

    .counts {
      right: calc(6 * var(--u));
      gap: 0;
    }

    .shared .counts {
      gap: calc(4 * var(--u));
    }

    .low {
      min-height: calc(202 * var(--u));
    }

    .telling .counts {
      display: none;
    }

    .telling .low {
      padding: 0 calc(8 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    main {
      --board: calc(340 * var(--u));
      --panel: calc(170 * var(--u));
    }

    .table {
      top: calc(50% - 179 * var(--u));
      left: calc(50% - 372 * var(--u));
      grid-template:
        'head place low' auto
        'figures place low' minmax(0, 1fr) / var(--panel) var(--board) calc(181 * var(--u));
      align-items: center;
      width: calc(744 * var(--u));
      height: calc(358 * var(--u));
    }

    .figures,
    .low {
      align-self: stretch;
    }

    .corner {
      margin-right: calc(-8 * var(--u));
    }

    .rope {
      --gap: calc(50vw - 372 * var(--u));

      top: calc(8 * var(--u));
      left: calc(-1 * var(--gap));
      height: calc(150 * var(--u));
      translate: none;
      mask-image: none;
    }

    .counts {
      top: auto;
      right: auto;
      bottom: 0;
      left: 0;
      align-items: flex-start;
      gap: calc(2 * var(--u));
      translate: none;
    }

    .low {
      min-height: 0;
    }
  }
</style>
