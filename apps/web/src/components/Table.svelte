<script lang="ts">
  import type { Snippet } from 'svelte';

  import { layout } from '../layout/layout.svelte';
  import Mark, { type Exit } from './Mark.svelte';

  interface Props {
    exit?: Exit;
    corner?: Snippet;
    figures?: Snippet;
    rope?: Snippet;
    time?: Snippet;
    score?: Snippet;
    status?: Snippet;
    rail?: Snippet;
    board: Snippet;
    low?: Snippet;
    panel?: Snippet;
    message?: Snippet;
    backdrop?: Snippet;
    news?: Snippet;
  }

  let {
    exit,
    corner,
    figures,
    rope,
    time,
    score,
    status,
    rail,
    board,
    low,
    panel,
    message,
    backdrop,
    news,
  }: Props = $props();

  const isNarrow = $derived(layout.isPhone || layout.isTall);
</script>

<main class={{ shared: rail, telling: message, plain: !rope }}>
  {#if backdrop}<div class="backdrop">{@render backdrop()}</div>{/if}
  <div class="table">
    <header>
      <Mark {exit} />
      {#if layout.isStacked}
        <div class="clock">
          {@render time?.()}
          {#if rail}{@render score?.()}{/if}
        </div>
      {/if}
      <div class="corner">{@render corner?.()}</div>
    </header>

    {#if panel}<div class="panel">{@render panel()}</div>{/if}
    {#if !panel || layout.isTurned}
      <div class="figures">
        {@render figures?.()}
        {#if rope}<div class="rope">{@render rope()}</div>{/if}
        {#if rail && layout.isStacked}
          <div class="others">{@render status?.()}{@render rail()}</div>
        {:else}
          <div class="counts">
            {#if !layout.isStacked}{@render time?.()}{/if}
            {@render score?.()}
            {@render status?.()}
            {#if isNarrow}{@render rail?.()}{/if}
          </div>
        {/if}
        {#if news && isNarrow}<div class="news">{@render news()}</div>{/if}
      </div>
    {/if}

    <div class="place">
      <div class="square">{@render board()}</div>
      {#if news && !isNarrow}<div class="news">{@render news()}</div>{/if}
    </div>
    {#if !panel}<div class="low">{@render (message ?? low)?.()}</div>{/if}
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

  .rope,
  .counts,
  .others {
    transition: opacity 0.3s ease;
  }

  .figures:has(:global([data-news])) > :is(.rope, .others) {
    opacity: 0;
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

  .shared.plain .counts {
    right: auto;
    left: 0;
    align-items: flex-start;
  }

  .panel {
    --part: panel;

    grid-row: 2 / 4;
    grid-column: 1;
    min-height: 0;
    padding-top: calc(28 * var(--u));
  }

  .place {
    --part: place;

    position: relative;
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

  .news {
    position: absolute;
    top: calc(100% + 42 * var(--u));
    left: 50%;
    width: max-content;
    max-width: 100%;
    pointer-events: none;
    translate: -50%;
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
    .shared {
      --kept: 366;
    }

    .figures {
      container-type: size;
    }

    .figures:has(:global(.watched)) {
      z-index: 1;
    }

    @container (height < 48px) {
      .counts {
        display: none;
      }
    }

    main {
      --board: min(
        calc(100vw - 20 * var(--u)),
        calc(100dvh - var(--top) - var(--bottom) - var(--kept, 350) * var(--u))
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

    .clock {
      transition: opacity 0.25s ease;
    }

    &:has(:global([data-said='true'] > *)) .clock {
      opacity: 0;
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

    .others {
      position: absolute;
      inset: 0 calc(6 * var(--u)) 0 0;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      justify-content: center;
      gap: calc(4 * var(--u));
      container-type: size;
    }

    .panel {
      grid-row: 3 / 5;
      padding: calc(12 * var(--u)) calc(8 * var(--u)) 0;
    }

    .low {
      min-height: calc(202 * var(--u));
    }

    .news {
      top: 50%;
      width: 100%;
      max-width: none;
      translate: -50% -50%;
    }

    .telling :is(.counts, .others) {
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

    .shared .rope {
      top: 0;
      left: calc(-1 * var(--gap));
      height: calc(118 * var(--u));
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

    .figures:has(:global([data-news])) .counts {
      opacity: 0;
    }

    .news {
      width: 100%;
      max-width: none;
      top: 50%;
      translate: -50% -50%;
    }

    .low {
      min-height: 0;
      contain: size;
    }

    .panel {
      grid-area: low;
      align-self: stretch;
      padding: 0;
    }
  }
</style>
