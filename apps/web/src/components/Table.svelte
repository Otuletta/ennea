<script lang="ts">
  import type { Snippet } from 'svelte';

  import { layout } from '../layout/layout.svelte';
  import Bar from './Bar.svelte';
  import SoundButton from './SoundButton.svelte';
  import ThemeButton from './ThemeButton.svelte';
  import { rise } from './transitions';

  interface Props {
    corner?: Snippet;
    title?: Snippet;
    time?: Snippet;
    score?: Snippet;
    status?: Snippet;
    rivals?: Snippet;
    task?: Snippet;
    board: Snippet;
    keys?: Snippet;
    tools?: Snippet;
    panel?: Snippet;
    message?: Snippet;
    review?: Snippet;
    news?: Snippet;
  }

  let {
    corner,
    title,
    time,
    score,
    status,
    rivals,
    task,
    board,
    keys,
    tools,
    panel,
    message,
    review,
    news,
  }: Props = $props();

  const isWide = $derived(layout.name === 'wide');
  const others = $derived(rivals ?? task);
  const guide = $derived(rivals ? undefined : (message ?? review));
  const aside = $derived(isWide ? (panel ?? guide ?? rivals ?? tools) : undefined);
  const kind = $derived(panel ? 'panel' : guide ? 'guide' : 'usual');
  const isRoomy = $derived(panel !== undefined || guide !== undefined);
  const middle = $derived.by(() => {
    if (!isWide) return layout.isTurned ? others : undefined;
    return rivals ? (message ?? tools) : task;
  });
</script>

<main
  class={{
    shared: rivals,
    tasked: task,
    telling: message,
    reviewing: review,
    eventful: news,
  }}
>
  <Bar>
    {@render corner?.()}
    {#if !review}<SoundButton />{/if}
    {#if !layout.isTurned}<ThemeButton />{/if}
  </Bar>

  <div class="figures">
    <div class="title">{@render title?.()}</div>
    {#if middle}<div class="middle">{@render middle()}</div>{/if}
    <div class="time">{@render time?.()}</div>
    <div class="score">{@render score?.()}</div>
    <div class="status">
      {@render status?.()}
      {#if news && !layout.isStacked}<div class="news">{@render news()}</div>{/if}
    </div>
  </div>

  {#if others && layout.isStacked}
    <div class="strip">
      {@render others()}
      {#if news}<div class="news">{@render news()}</div>{/if}
    </div>
  {/if}

  <div class="place"><div class="square">{@render board()}</div></div>

  {#if isWide}
    <div class="low">{@render keys?.()}</div>
    {#if aside}<div class={['side', { roomy: isRoomy, panel }]}>
        {#key kind}<div class="pane" in:rise={{ duration: 300 }}>{@render aside()}</div>{/key}
      </div>{/if}
  {:else}
    <div class="low">
      {#if message}
        {@render message()}
      {:else if review}
        {@render review()}
        {@render keys?.()}
      {:else}
        <div class="controls" in:rise={{ duration: 300, distance: 10 }}>
          {@render keys?.()}
          {@render tools?.()}
        </div>
      {/if}
    </div>
  {/if}
</main>

<style>
  main {
    --board: calc(620 * var(--u));
    --b: calc(var(--board) / 9);

    position: relative;
    width: min(100vw, calc(1440 * var(--u)));
    height: 100dvh;
    margin: 0 auto;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  .figures,
  .place,
  .low,
  .side {
    position: absolute;
    top: calc(50% - 344 * var(--u));
  }

  .figures {
    --part: figures;

    left: calc(56 * var(--u));
    display: flex;
    flex-direction: column;
    width: calc(326 * var(--u));
    height: var(--board);
  }

  .title {
    margin-bottom: auto;
  }

  .middle {
    display: flex;
    flex: 0 1 auto;
    flex-direction: column;
    justify-content: center;
    min-height: 0;
    margin: calc(16 * var(--u)) 0 auto;
  }

  .score {
    margin-top: calc(20 * var(--u));
  }

  .status {
    position: relative;
    margin-top: calc(12 * var(--u));
  }

  .eventful .status {
    min-height: calc(56 * var(--u));
  }

  .news {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
  }

  .status:has(:global([data-news])) > :global(:not(.news)) {
    visibility: hidden;
  }

  :is(.title, .time, .score, .status):empty {
    display: none;
  }

  .place {
    --part: place;

    left: calc(50% - var(--board) / 2);
  }

  .square {
    position: relative;
    width: var(--board);
    height: var(--board);
  }

  .low {
    --part: low;

    top: calc(50% + 294 * var(--u));
    left: calc(50% - 330 * var(--u));
    width: calc(660 * var(--u));
    height: calc(138 * var(--u));
  }

  .side {
    --part: side;

    right: calc(44 * var(--u));
    width: calc(264 * var(--u));
    height: var(--board);
  }

  .pane {
    height: 100%;
  }

  .panel {
    z-index: 4;
  }

  .roomy {
    width: calc(330 * var(--u));
    height: calc(752 * var(--u));
    overflow-y: auto;
    scrollbar-width: none;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    main {
      --board: min(
        calc(100vw - 24 * var(--u)),
        calc(100dvh - env(safe-area-inset-top) - var(--foot) - var(--kept) * var(--u))
      );
      --foot: max(env(safe-area-inset-bottom), calc(12 * var(--u)));
      --lowest: 164;
      --kept: 328;

      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100vw;
      padding: env(safe-area-inset-top) 0 var(--foot);
    }

    .shared {
      --lowest: 146;
      --kept: 364;
    }

    .tasked {
      --kept: 400;
      --task: max(52px, calc(62 * var(--u)));
    }

    .reviewing {
      --lowest: 250;
      --kept: 404;
    }

    main > :global(header) {
      width: 100%;
    }

    .figures,
    .place,
    .low,
    .strip {
      position: relative;
      inset: auto;
      flex: none;
      width: var(--board);
      height: auto;
    }

    .figures {
      display: grid;
      grid-template:
        'title time' auto
        'score status' minmax(max(20px, calc(24 * var(--u))), auto) / minmax(0, 1fr) auto;
      gap: calc(4 * var(--u)) calc(12 * var(--u));
      align-items: center;
      padding: 0 calc(4 * var(--u));
    }

    .title {
      min-width: 0;
      margin: 0;
    }

    .title,
    .score {
      justify-self: start;
    }

    .time,
    .status {
      justify-self: end;
    }

    .score,
    .status {
      min-height: 0;
      margin: 0;
    }

    .score:empty + .status {
      grid-area: score;
      justify-self: start;
    }

    .strip,
    .place,
    .low {
      margin-top: auto;
    }

    .strip {
      height: calc(60 * var(--u));
    }

    .tasked .strip {
      order: 1;
      height: var(--task);
      margin-top: calc(10 * var(--u));
    }

    .tasked .low {
      order: 2;
    }

    .strip > :global(*) {
      transition: opacity 0.3s ease;
    }

    .strip:has(:global([data-news])) > :global(:not(.news)) {
      opacity: 0;
    }

    .news {
      position: absolute;
      inset: 0;
      height: auto;
      pointer-events: none;
    }

    .low,
    .controls {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: min(calc(26 * var(--u)), 2.4dvh);
    }

    .controls {
      flex: 1;
    }

    .low {
      width: calc(100vw - 16 * var(--u));
      max-width: calc(var(--board) + 24 * var(--u));
      min-height: calc(var(--lowest) * var(--u));
    }

    :is(.shared, .telling, .reviewing) .low {
      width: var(--board);
    }

    .telling .low {
      justify-content: flex-end;
      height: calc(var(--lowest) * var(--u));
    }

    .tasked.telling .strip {
      display: none;
    }

    .tasked.telling .low {
      height: calc((var(--lowest) + 10) * var(--u) + var(--task));
    }
  }

  :global([data-layout~='upright']) {
    .low {
      max-width: none;
    }

    :is(.telling, .reviewing) .low {
      width: calc(100vw - 24 * var(--u));
    }

    .shared:not(.telling) .low {
      width: calc(100vw - 16 * var(--u));
    }
  }

  :global([data-layout='tall']) main {
    --lowest: 176;
    --kept: 384;
  }

  :global([data-layout='tall']) main > :global(header) {
    width: calc(var(--board) + 24 * var(--u));
  }

  :global([data-layout='tall']) main.reviewing {
    --kept: 436;
  }

  :global([data-layout='tall']) main:is(.shared, .tasked) {
    --kept: 450;
  }

  :global([data-layout~='turned']) {
    main {
      --board: calc(350 * var(--u));

      display: grid;
      grid-template:
        'bar place low' auto
        'figures place low' minmax(0, 1fr) / calc(184 * var(--u)) var(--board) calc(196 * var(--u));
      gap: calc(6 * var(--u)) calc(22 * var(--u));
      align-content: center;
      justify-content: center;
      width: auto;
      padding: calc(20 * var(--u)) env(safe-area-inset-right) calc(20 * var(--u))
        env(safe-area-inset-left);
    }

    main > :global(header) {
      grid-area: bar;
      justify-content: flex-start;
      height: max(40px, calc(44 * var(--u)));
      margin-left: calc(-10 * var(--u));
      padding: 0;
    }

    main > :global(header .mark) {
      display: none;
    }

    .figures,
    .place,
    .low {
      position: relative;
      inset: auto;
      width: auto;
      height: auto;
      min-height: 0;
    }

    .figures {
      grid-area: figures;
      contain: size;
    }

    .middle {
      flex: 1 1 0;
      margin: calc(8 * var(--u)) 0;
    }

    .title {
      margin: 0;
    }

    .title:last-of-type,
    .figures:not(:has(.middle)) .title {
      margin-bottom: auto;
    }

    .figures:has(:global([data-news])) :is(.middle, .time, .score) {
      visibility: hidden;
    }

    .eventful .status {
      min-height: 0;
    }

    .news {
      top: auto;
      bottom: 0;
    }

    .score {
      margin-top: calc(6 * var(--u));
    }

    .status {
      margin-top: calc(2 * var(--u));
    }

    .place {
      grid-area: place;
      align-self: center;
    }

    .low {
      grid-area: low;
      display: flex;
      flex-direction: column;
      contain: size;
    }

    .controls {
      display: flex;
      flex: 1;
      flex-direction: column-reverse;
      gap: calc(8 * var(--u));
      min-height: 0;
    }

    :is(.telling, .reviewing) .low {
      overflow-y: auto;
      scrollbar-width: none;
    }
  }
</style>
