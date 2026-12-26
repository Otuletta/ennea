<script lang="ts">
  import { LESSONS, type Technique } from '@sudoku/model';

  import { layout } from '../../layout/layout.svelte';
  import { learntLessons } from '../../lessons/learnt.svelte';
  import { keepShown, ropeImage } from '../../ropes/images';
  import Rope from '../../ropes/Rope.svelte';
  import { courseText } from '../../text';
  import { theme } from '../../theme/theme.svelte';
  import { FLAT, UPRIGHT, columnOf, rowOf, stretchesOf } from './path';

  let { lesson = $bindable() }: { lesson: Technique } = $props();

  const shape = $derived(layout.isStacked ? UPRIGHT : FLAT);
  const tied = $derived(`path-tied-${shape.image}` as const);
  const isTied = (index: number) => !learntLessons.has(LESSONS[index]!);
  const stretches = $derived(stretchesOf(isTied, shape));

  $effect(() => keepShown(tied));

  const units = (amount: number) => `calc(${amount.toFixed(3)} * var(--un))`;
  const middleOf = (column: number) => (column - (shape.columns - 1) / 2) * shape.pitch.x;
</script>

<div
  class={['path', shape.image]}
  style:--pitch-x={shape.pitch.x}
  style:--pitch-y={shape.pitch.y}
  style:--width={units(shape.size.width)}
  style:--height={units(shape.size.height)}
>
  <div
    class="rope"
    role="img"
    aria-label={courseText.knots(LESSONS.length - learntLessons.count)}
    style:left={units(-shape.origin.x)}
    style:top={units(-shape.origin.y)}
  >
    <Rope name="path-{shape.image}" />
    {#each stretches as { row, from, to } (`${row}-${from}`)}
      {const before = $derived(from === 0 ? 0.8 : 0.2)}
      {const after = $derived(to === shape.columns - 1 ? 0.8 : 0.2)}
      {const left = $derived(shape.origin.x + middleOf(from) - shape.pitch.x / 2 - before)}
      {const top = $derived(shape.origin.y + row * shape.pitch.y)}
      <i
        style:left={units(left)}
        style:top={units(top)}
        style:width={units((to - from + 1) * shape.pitch.x + before + after)}
        style:background-image="url({ropeImage(tied, theme.painted)})"
        style:background-position="{units(-left)}
        calc(var(--above) - {units(top)})"
      ></i>
    {/each}
  </div>

  {#each LESSONS as at, index (at)}
    {const isLearnt = $derived(learntLessons.has(at))}
    <button
      class={{ tied: !isLearnt }}
      aria-label={courseText.state(at, isLearnt, learntLessons.isOpen(at))}
      aria-pressed={at === lesson}
      style:left={units(middleOf(columnOf(index, shape)))}
      style:top={units(rowOf(index, shape) * shape.pitch.y)}
      onclick={() => (lesson = at)}
    >
      <span>{index + 1}</span>
    </button>
  {/each}
</div>

<style>
  .path {
    --un: calc(35 * var(--u));
    --above: calc(1.1 * var(--un));
    --label: calc(38 * var(--u));

    position: absolute;
    top: calc(50cqh - 279 * var(--u));
    left: calc(50cqw + 243 * var(--u));
  }

  .rope {
    position: absolute;
    width: var(--width);
    height: var(--height);
  }

  .rope > :global(img) {
    width: 100%;
    height: 100%;
  }

  i {
    position: absolute;
    height: calc(var(--pitch-y) * 0.74 * var(--un));
    margin-top: calc(-1 * var(--above));
    background-repeat: no-repeat;
    background-size: var(--width) var(--height);
    mask:
      linear-gradient(
        to right,
        transparent,
        #000 calc(0.45 * var(--un)) calc(100% - 0.45 * var(--un)),
        transparent
      ),
      linear-gradient(transparent, #000 calc(0.3 * var(--un)) 72%, transparent);
    mask-composite: intersect;
  }

  button {
    position: absolute;
    width: calc(var(--pitch-x) * var(--un));
    height: calc(var(--pitch-y) * 0.93 * var(--un));
    margin: calc(-1.25 * var(--un)) 0 0 calc(var(--pitch-x) / -2 * var(--un));
    pointer-events: auto;
  }

  span {
    position: absolute;
    top: calc(1.85 * var(--un));
    left: 50%;
    display: grid;
    place-items: center;
    min-width: calc(46 * var(--u));
    height: var(--label);
    padding: 0 calc(8 * var(--u));
    border-radius: 999px;
    font-size: max(13px, calc(25 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1;
    translate: -50%;
    transition:
      background 0.25s ease,
      color 0.25s ease;
  }

  .tied span {
    top: calc(3.05 * var(--un));
  }

  button:focus-visible {
    outline-offset: calc(-6 * var(--u));
    border-radius: calc(24 * var(--u));
  }

  @media (hover: hover) {
    button:hover span {
      background: var(--chip);
    }
  }

  button[aria-pressed='true'] span {
    background: var(--fill);
    color: var(--on);
  }

  .upright {
    --un: min(
      calc(24 * var(--u)),
      calc((100cqh - var(--top) - var(--bottom) - max(322 * var(--u), 222px)) / 19.2)
    );
    --above: calc(0.85 * var(--un));
    --label: max(18px, calc(21 * var(--u)));

    top: calc(var(--top) + 82 * var(--u));
    left: 50cqw;

    & i {
      height: calc(var(--pitch-y) * 0.93 * var(--un));
    }

    & button {
      height: calc(var(--pitch-y) * var(--un));
      margin-top: calc(-0.8 * var(--un));
    }

    & span {
      top: calc(1.35 * var(--un));
      min-width: calc(34 * var(--u));
      padding: 0 calc(5 * var(--u));
      font-size: max(13px, calc(15.5 * var(--u)));
    }

    & .tied span {
      top: calc(2.42 * var(--un));
    }
  }

  :global([data-layout='tall']) .upright {
    --un: min(
      calc(30 * var(--u)),
      calc((100cqh - var(--top) - var(--bottom) - max(322 * var(--u), 222px)) / 19.2)
    );
  }

  :global([data-layout~='turned']) .path {
    --un: calc(19 * var(--u));
    --label: calc(20 * var(--u));

    top: calc(50cqh - 160 * var(--u));
    left: calc(50cqw + 124 * var(--u));

    & span {
      min-width: calc(32 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
    }
  }
</style>
