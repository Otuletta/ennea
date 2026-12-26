<script lang="ts">
  import { untrack, type Snippet } from 'svelte';
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  import { ROWS, columnOf, rowOf } from '../play/cells';
  import type { Play } from '../play/play.svelte';
  import { text } from '../text/es';
  import Digits from './Digits.svelte';
  import HintMarks from './HintMarks.svelte';
  import Waves from './Waves.svelte';

  const GAPS = [1, 2, 3, 4, 5, 6, 7, 8];
  const LENS_SIZE = 0.842;
  const RIM = 1.6;
  const SHAKE = [0, -9, 8, -6, 4, -2, 0];
  const NUDGE = [0, -3, 2, 0];

  interface Props {
    play: Play;
    layer?: Snippet;
    cover?: Snippet;
    veil?: Snippet;
  }

  let { play, layer, cover, veil }: Props = $props();

  let lensLayer: HTMLElement;

  const lens = new Spring(
    untrack(() => spot(play.selected)),
    { stiffness: 0.17, damping: 0.72 },
  );

  const hidden = $derived(play.phase === 'hidden');
  const eliminating = $derived(
    play.hint?.type === 'deduce' && play.hint.step.conclusion.type === 'eliminate',
  );
  const aiming = $derived((play.phase === 'playing' || play.phase === 'review') && !eliminating);
  const rim = $derived(lensShape(lens.current, lens.target, 0));
  const shape = $derived(lensShape(lens.current, lens.target, RIM));

  $effect(() => {
    lens.set(spot(play.selected), { instant: prefersReducedMotion.current });
  });

  $effect(() => {
    if (play.mistakes > 0) shake(SHAKE, 440);
  });

  $effect(() => {
    if (play.refusals > 0) shake(NUDGE, 220);
  });

  function spot(cell: number) {
    return { x: columnOf(cell), y: rowOf(cell) };
  }

  function lensShape(
    at: { x: number; y: number },
    target: { x: number; y: number },
    inner: number,
  ): string {
    const pull = { x: Math.abs(target.x - at.x), y: Math.abs(target.y - at.y) };
    const width = LENS_SIZE + Math.min(pull.x * 0.16, 0.4) - Math.min(pull.y * 0.05, 0.12);
    const height = LENS_SIZE + Math.min(pull.y * 0.16, 0.4) - Math.min(pull.x * 0.05, 0.12);
    const left = at.x + (1 - width) / 2;
    const top = at.y + (1 - height) / 2;
    const sides = [top, 9 - left - width, 9 - top - height, left];
    const insets = sides.map(
      (side) => `calc(${((side / 9) * 100).toFixed(3)}% + ${inner} * var(--u))`,
    );
    return `inset(${insets.join(' ')} round calc(${20 - inner} * var(--u)))`;
  }

  function shake(steps: number[], duration: number) {
    if (prefersReducedMotion.current) return;
    const frames = steps.map((step) => `translateX(calc(${step} * var(--u)))`);
    lensLayer.animate({ transform: frames }, { duration, easing: 'ease-out' });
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

<div
  class={['board', { aiming }]}
  data-anchor="board"
  style:--lens-x={lens.current.x}
  style:--lens-y={lens.current.y}
>
  <div class="beam across"></div>
  <div class="beam down"></div>
  {#each GAPS as gap (gap)}
    <div class={['line', 'vertical', { thick: gap % 3 === 0 }]} style:--at={gap}></div>
    <div class={['line', 'horizontal', { thick: gap % 3 === 0 }]} style:--at={gap}></div>
  {/each}
  <Waves {play} />

  <div class={['content', { veiled: hidden }]}>
    <div class="layer"><Digits {play} /></div>
    <HintMarks {play} />
    {@render layer?.()}
    <div class="layer aim" bind:this={lensLayer}>
      <div class="halo"></div>
      <div class="rim" style:clip-path={rim}></div>
      <div class="lens" style:clip-path={shape}><Digits {play} inLens /></div>
    </div>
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
  .board {
    position: absolute;
    inset: 0;
  }

  .beam {
    position: absolute;
    opacity: 0;
    transition: opacity 0.35s ease;
  }

  .aiming .beam {
    opacity: 1;
  }

  .across {
    left: -100%;
    top: 0;
    width: 200%;
    height: calc(100% / 9);
    background: linear-gradient(90deg, transparent 8%, var(--beam) 50%, transparent 92%);
    transform: translate(calc((var(--lens-x) + 0.5) / 9 * 50%), calc(var(--lens-y) * 100%));
  }

  .down {
    left: 0;
    top: -100%;
    width: calc(100% / 9);
    height: 200%;
    background: linear-gradient(transparent 8%, var(--beam) 50%, transparent 92%);
    transform: translate(calc(var(--lens-x) * 100%), calc((var(--lens-y) + 0.5) / 9 * 50%));
  }

  .line {
    --stroke: var(--hair);

    position: absolute;
    background: linear-gradient(var(--toward), transparent, var(--stroke) 16% 84%, transparent);
  }

  .vertical {
    --toward: 180deg;

    top: 0;
    bottom: 0;
    left: calc(var(--at) * 100% / 9);
    width: 1px;
  }

  .horizontal {
    --toward: 90deg;

    left: 0;
    right: 0;
    top: calc(var(--at) * 100% / 9);
    height: 1px;
  }

  .line.thick {
    --stroke: color-mix(in srgb, var(--ink) 46%, transparent);
  }

  .content,
  .layer,
  .cells,
  .rim,
  .lens {
    position: absolute;
    inset: 0;
  }

  .content {
    transition:
      opacity 0.4s ease,
      filter 0.4s ease;
  }

  .veiled {
    opacity: 0;
    filter: blur(calc(16 * var(--u)));
  }

  .aim {
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  .aiming .aim {
    opacity: 1;
  }

  .halo {
    position: absolute;
    width: calc(100% / 9);
    height: calc(100% / 9);
    transform: translate(calc(var(--lens-x) * 100%), calc(var(--lens-y) * 100%));
  }

  .halo::before {
    content: '';
    position: absolute;
    inset: calc(8 * var(--u));
    border-radius: calc(20 * var(--u));
    box-shadow: 0 calc(8 * var(--u)) calc(40 * var(--u)) calc(4 * var(--u)) var(--halo);
  }

  .rim {
    background: var(--focus-rim);
  }

  .lens {
    --lens-ink: var(--focus-ink);

    background: var(--focus);
  }

  .cells {
    display: grid;
    grid-template: repeat(9, 1fr) / repeat(9, 1fr);
    cursor: pointer;
    outline: none;
  }

  .row {
    display: contents;
  }
</style>
