<script lang="ts">
  import type { Snippet } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';

  import { ROWS, columnOf, rowOf } from '../play/cells';
  import type { Play } from '../play/play.svelte';
  import { text } from '../text';
  import Digits from './Digits.svelte';
  import HintMarks from './HintMarks.svelte';
  import Waves from './Waves.svelte';

  const SHAKE = [0, -9, 8, -6, 4, -2, 0];
  const NUDGE = [0, -3, 2, 0];
  const FLICKER = 900;

  interface Props {
    play: Play;
    ground?: Snippet;
    layer?: Snippet;
    cover?: Snippet;
    veil?: Snippet;
  }

  let { play, ground, layer, cover, veil }: Props = $props();

  let board: HTMLElement;
  let isDim = $state(false);

  const hidden = $derived(play.phase === 'hidden');
  const eliminating = $derived(
    play.hint?.type === 'deduce' && play.hint.step.conclusion.type === 'eliminate',
  );
  const aimed = $derived(
    (play.phase === 'playing' || play.phase === 'review') && !eliminating ? play.selected : null,
  );

  $effect(() => {
    if (play.mistakes > 0) shake(SHAKE, 440);
  });

  $effect(() => {
    if (play.refusals > 0) shake(NUDGE, 220);
  });

  $effect(() => {
    const wait = prefersReducedMotion.current ? 0 : FLICKER;
    const timer = play.isDark ? setTimeout(() => (isDim = true), wait) : 0;
    return () => {
      clearTimeout(timer);
      isDim = false;
    };
  });

  function shake(steps: number[], duration: number) {
    if (prefersReducedMotion.current) return;
    const frames = steps.map((step) => `calc(${step} * var(--u))`);
    for (const part of board.querySelectorAll(`[data-square="${play.selected}"], .aim`)) {
      part.animate({ translate: frames }, { duration, easing: 'ease-out' });
    }
  }

  function pick(event: PointerEvent) {
    if (event.button !== 0 || play.phase !== 'playing') return;
    const target = (event.target as Element).closest<HTMLElement>('[data-cell]');
    if (target) play.select(Number(target.dataset.cell));
  }

  function describe(cell: number): string {
    const square = play.board[cell]!;
    const content =
      square.kind === 'notes'
        ? square.value.length > 0
          ? text.cellNotes(square.value)
          : text.emptyCell
        : play.isSettled(cell)
          ? String(square.value)
          : text.wrongDigit(square.value);
    const caption = play.captionOf(cell);
    const shown = [play.isCovered(cell) ? null : content, caption].filter(Boolean).join(', ');
    return text.cell(rowOf(cell) + 1, columnOf(cell) + 1, shown);
  }
</script>

<div class={['board', { dim: isDim, bare: hidden }]} data-anchor="board" bind:this={board}>
  <div class="blocks" aria-hidden="true">
    {#each { length: 9 }, block (block)}<i></i>{/each}
  </div>
  {@render ground?.()}
  <Digits {play} {aimed} isBlank={hidden} />

  <div class={['content', { veiled: hidden }]}>
    <Waves {play} />
    <HintMarks {play} />
    {@render layer?.()}
    {@render cover?.()}
  </div>

  <div
    class="cells"
    role="grid"
    tabindex="0"
    inert={hidden}
    aria-label={text.board}
    aria-activedescendant="cell-{play.selected}"
    onpointerdown={pick}
  >
    {#each ROWS as row, index (index)}
      <div class="row" role="row">
        {#each row as cell (cell)}
          <div
            id="cell-{cell}"
            data-cell={cell}
            role="gridcell"
            aria-selected={cell === play.selected}
            aria-label={describe(cell)}
          ></div>
        {/each}
      </div>
    {/each}
  </div>

  {#if hidden}{@render veil?.()}{/if}
</div>

<style>
  .board,
  .blocks,
  .content,
  .cells {
    position: absolute;
    inset: 0;
  }

  .dim {
    --cell: var(--dim-cell);
    --ink: var(--dim-ink);
    --mine: var(--dim-mine);
    --soft: var(--dim-ink);
    --hairline: var(--dim-hairline);

    color: var(--ink);
  }

  .bare {
    --hairline: transparent;
  }

  .blocks {
    display: grid;
    grid-template: repeat(3, minmax(0, 1fr)) / repeat(3, minmax(0, 1fr));
    gap: 1.3%;
  }

  .blocks i {
    border-radius: calc(0.22 * var(--b));
    background:
      linear-gradient(var(--hairline), var(--hairline)) calc(100% / 3) 0 / 1px 100% no-repeat,
      linear-gradient(var(--hairline), var(--hairline)) calc(200% / 3) 0 / 1px 100% no-repeat,
      linear-gradient(var(--hairline), var(--hairline)) 0 calc(100% / 3) / 100% 1px no-repeat,
      linear-gradient(var(--hairline), var(--hairline)) 0 calc(200% / 3) / 100% 1px no-repeat,
      var(--cell);
    box-shadow: 0 calc(0.07 * var(--b)) calc(0.26 * var(--b)) var(--lifted);
    transition: background-color 0.12s ease;
  }

  .content {
    pointer-events: none;
    transition: opacity 0.4s ease;
  }

  .veiled {
    opacity: 0;
  }

  .cells {
    display: grid;
    grid-template: repeat(9, 1fr) / repeat(9, 1fr);
    cursor: pointer;
    outline: none;
  }

  .board:has(.cells:focus-visible) {
    --focus: 1;
  }

  .row {
    display: contents;
  }
</style>
