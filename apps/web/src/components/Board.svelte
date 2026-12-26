<script lang="ts">
  import type { Snippet } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';

  import { ROWS, columnOf, rowOf } from '../play/cells';
  import type { Play } from '../play/play.svelte';
  import Rope from '../ropes/Rope.svelte';
  import { text } from '../text';
  import Digits from './Digits.svelte';
  import HintMarks from './HintMarks.svelte';
  import Waves from './Waves.svelte';

  const SHAKE = [0, -9, 8, -6, 4, -2, 0];
  const NUDGE = [0, -3, 2, 0];

  interface Props {
    play: Play;
    layer?: Snippet;
    cover?: Snippet;
    veil?: Snippet;
  }

  let { play, layer, cover, veil }: Props = $props();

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

  function shake(steps: number[], duration: number) {
    if (prefersReducedMotion.current) return;
    const frames = steps.map((step) => `translateX(calc(${step} * var(--u)))`);
    const target = document.querySelector(`[data-square="${play.selected}"]`);
    target?.animate({ transform: frames }, { duration, easing: 'ease-out' });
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

<div class="board" data-anchor="board">
  <Digits {play} {aimed} isBlank={hidden} />
  <div class="weave"><Rope name="weave" /></div>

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
  .content,
  .cells {
    position: absolute;
    inset: 0;
  }

  .weave {
    position: absolute;
    inset: -5%;
    pointer-events: none;
  }

  .weave > :global(img) {
    width: 100%;
    height: 100%;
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

  .cells:focus-visible {
    border-radius: calc(0.2 * var(--b));
    outline: 2px solid var(--rule);
    outline-offset: calc(0.1 * var(--b));
  }

  .row {
    display: contents;
  }
</style>
