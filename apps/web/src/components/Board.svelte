<script lang="ts">
  import { untrack } from 'svelte';
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  import { ROWS, columnOf, rowOf } from '../game/cells';
  import type { Game } from '../game/game.svelte';
  import { text } from '../text/es';
  import Digits from './Digits.svelte';
  import HintMarks from './HintMarks.svelte';
  import PauseVeil from './PauseVeil.svelte';
  import Waves from './Waves.svelte';

  const GAPS = [1, 2, 3, 4, 5, 6, 7, 8];
  const LENS_SIZE = 0.842;
  const SHAKE = [0, -9, 8, -6, 4, -2, 0];
  const NUDGE = [0, -3, 2, 0];

  let { game }: { game: Game } = $props();

  let slab: HTMLElement;
  let lensLayer: HTMLElement;

  const lens = new Spring(
    untrack(() => spot(game.selected)),
    { stiffness: 0.17, damping: 0.72 },
  );
  const light = new Spring({ x: 68, y: 30 }, { stiffness: 0.05, damping: 0.9 });

  const paused = $derived(game.view.status === 'paused');
  const eliminating = $derived(
    game.hint?.type === 'deduce' && game.hint.step.conclusion.type === 'eliminate',
  );
  const aiming = $derived(!paused && !game.isOver && !eliminating);
  const shape = $derived(lensShape(lens.current, lens.target));

  $effect(() => {
    lens.set(spot(game.selected), { instant: prefersReducedMotion.current });
  });

  $effect(() => {
    if (game.mistakes > 0) shake(SHAKE, 440);
  });

  $effect(() => {
    if (game.refusals > 0) shake(NUDGE, 220);
  });

  function spot(cell: number) {
    return { x: columnOf(cell), y: rowOf(cell) };
  }

  function lensShape(at: { x: number; y: number }, target: { x: number; y: number }): string {
    const pull = { x: Math.abs(target.x - at.x), y: Math.abs(target.y - at.y) };
    const width = LENS_SIZE + Math.min(pull.x * 0.16, 0.4) - Math.min(pull.y * 0.05, 0.12);
    const height = LENS_SIZE + Math.min(pull.y * 0.16, 0.4) - Math.min(pull.x * 0.05, 0.12);
    const left = at.x + (1 - width) / 2;
    const top = at.y + (1 - height) / 2;
    const sides = [top, 9 - left - width, 9 - top - height, left];
    return `inset(${sides.map((side) => `${((side / 9) * 100).toFixed(3)}%`).join(' ')} round calc(20 * var(--u)))`;
  }

  function shake(steps: number[], duration: number) {
    if (prefersReducedMotion.current) return;
    const frames = steps.map((step) => `translateX(calc(${step} * var(--u)))`);
    lensLayer.animate({ transform: frames }, { duration, easing: 'ease-out' });
  }

  function followPointer({ clientX, clientY }: PointerEvent) {
    if (prefersReducedMotion.current) return;
    const { left, top, width, height } = slab.getBoundingClientRect();
    light.target = { x: ((clientX - left) / width) * 100, y: ((clientY - top) / height) * 100 };
  }

  function pick(event: PointerEvent) {
    if (event.button !== 0 || paused || game.isOver) return;
    const target = (event.target as Element).closest<HTMLElement>('[data-cell]');
    if (target) game.select(Number(target.dataset.cell));
  }

  function describe(cell: number): string {
    const square = game.view.board[cell]!;
    const content =
      square.kind === 'notes'
        ? square.value.length > 0
          ? text.cellNotes(square.value)
          : text.emptyCell
        : game.isSettled(cell)
          ? String(square.value)
          : text.wrongDigit(square.value);
    return text.cell(rowOf(cell) + 1, columnOf(cell) + 1, content);
  }
</script>

<svelte:window onpointermove={followPointer} />

<div
  bind:this={slab}
  class={['slab', { aiming }]}
  style:--light-x="{light.current.x}%"
  style:--light-y="{light.current.y}%"
  style:--lens-x={lens.current.x}
  style:--lens-y={lens.current.y}
>
  <div class="beam across"></div>
  <div class="beam down"></div>
  {#each GAPS as gap (gap)}
    <div class={['line', 'vertical', { thick: gap % 3 === 0 }]} style:--at={gap}></div>
    <div class={['line', 'horizontal', { thick: gap % 3 === 0 }]} style:--at={gap}></div>
  {/each}
  <Waves {game} />

  <div class={['content', { veiled: paused }]}>
    <div class="layer"><Digits {game} /></div>
    <HintMarks {game} />
    <div class="layer aim" bind:this={lensLayer}>
      <div class="halo"></div>
      <div class="lens" style:clip-path={shape}><Digits {game} inLens /></div>
    </div>
  </div>

  <div
    class="cells"
    role="grid"
    tabindex="0"
    inert={paused}
    aria-label={text.board}
    aria-activedescendant="cell-{game.selected}"
    onpointerdown={pick}
  >
    {#each ROWS as row, index (index)}
      <div class="row" role="row">
        {#each row as cell (cell)}
          <div
            id="cell-{cell}"
            data-cell={cell}
            role="gridcell"
            aria-selected={cell === game.selected}
            aria-label={describe(cell)}
          ></div>
        {/each}
      </div>
    {/each}
  </div>

  {#if paused}
    <PauseVeil {game} />
  {/if}
</div>

<style>
  .slab {
    position: relative;
    width: calc(684 * var(--u));
    height: calc(684 * var(--u));
    border-radius: calc(40 * var(--u));
    overflow: hidden;
    isolation: isolate;
    user-select: none;
    background:
      radial-gradient(
        circle calc(340 * var(--u)) at var(--light-x) var(--light-y),
        var(--halo),
        transparent
      ),
      var(--slab);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair),
      0 calc(50 * var(--u)) calc(110 * var(--u)) calc(-20 * var(--u)) var(--shade);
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

  .lens {
    background: var(--lens);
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
