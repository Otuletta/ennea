<script lang="ts">
  import { LESSONS, type Technique } from '@sudoku/model';
  import type { Snippet } from 'svelte';

  import Icon from '../../components/Icon.svelte';
  import { learntLessons } from '../../lessons/learnt.svelte';
  import { courseText } from '../../text/course';

  const COLUMNS = 5;
  const ROWS = Math.ceil((LESSONS.length + 1) / COLUMNS);

  let { lesson = $bindable() }: { lesson: Technique } = $props();

  const isComplete = $derived(learntLessons.next === null);
  const reached = $derived(
    learntLessons.next ? LESSONS.indexOf(learntLessons.next) : LESSONS.length,
  );

  function placeOf(index: number): { row: number; column: number } {
    const row = Math.floor(index / COLUMNS);
    const along = index % COLUMNS;
    return { row, column: row % 2 === 0 ? along : COLUMNS - 1 - along };
  }

  function trailTo(last: number): string {
    return Array.from({ length: last + 1 }, (_, index) => placeOf(index))
      .map(({ row, column }) => `${column + 0.5},${row + 0.5}`)
      .join(' ');
  }
</script>

{#snippet spot(index: number, content: Snippet)}
  {const { row, column } = $derived(placeOf(index))}
  <div class="spot" style:grid-area="{row + 1} / {column + 1}">{@render content()}</div>
{/snippet}

<div class="path" style:--rows={ROWS} style:--columns={COLUMNS}>
  <svg viewBox="0 0 {COLUMNS} {ROWS}" preserveAspectRatio="none" aria-hidden="true">
    <polyline points={trailTo(LESSONS.length)} />
    <polyline class="walked" points={trailTo(reached)} />
  </svg>

  {#each LESSONS as at, index (at)}
    {const isLearnt = $derived(learntLessons.has(at))}
    {const isOpen = $derived(learntLessons.isOpen(at))}
    {#snippet stage()}
      <button
        class={{ learnt: isLearnt, open: isOpen && !isLearnt }}
        aria-label={courseText.state(at, isLearnt, isOpen)}
        aria-pressed={at === lesson}
        onclick={() => (lesson = at)}
      >
        {index + 1}
      </button>
    {/snippet}
    {@render spot(index, stage)}
  {/each}

  {#snippet goal()}
    <div
      class={['goal', { learnt: isComplete }]}
      role="img"
      aria-label={courseText.goal(isComplete)}
    >
      <Icon name="medal" size={34} />
    </div>
  {/snippet}
  {@render spot(LESSONS.length, goal)}
</div>

<style>
  .path {
    --fill: color-mix(in srgb, var(--sea) 92%, var(--ink));

    position: absolute;
    inset: calc(18 * var(--u));
    display: grid;
    grid-template: repeat(var(--rows), minmax(0, 1fr)) / repeat(var(--columns), minmax(0, 1fr));
  }

  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    fill: none;
    stroke: var(--rule);
    stroke-width: max(3px, calc(5 * var(--u)));
    stroke-linejoin: round;
  }

  polyline {
    vector-effect: non-scaling-stroke;
  }

  .walked {
    stroke: var(--mine);
  }

  .spot {
    position: relative;
    display: grid;
    place-items: center;
    container-type: size;
  }

  button,
  .goal {
    display: grid;
    place-items: center;
    width: min(72cqw, 72cqh);
    height: min(72cqw, 72cqh);
    border-radius: 50%;
    background: var(--fill);
    box-shadow: inset 0 0 0 1px var(--rule);
    color: var(--soft);
    font-size: max(15px, calc(26 * var(--u)));
    font-weight: 450;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    transition:
      background 0.2s ease,
      color 0.2s ease,
      scale 0.2s ease;
  }

  .open {
    box-shadow: inset 0 0 0 2px var(--mine);
    color: var(--mine);
    font-weight: 650;
  }

  .learnt {
    background: var(--mine);
    box-shadow: none;
    color: var(--sky);
    font-weight: 650;
  }

  .goal.learnt {
    background: var(--amber);
    color: var(--amber-ink);
  }

  button[aria-pressed='true'] {
    background: var(--focus);
    box-shadow: 0 0 0 max(3px, calc(5 * var(--u))) var(--focus-rim);
    color: var(--focus-ink);
  }

  @media (hover: hover) {
    button:hover {
      scale: 1.06;
    }
  }

  :global([data-layout~='phone']) .path {
    inset: calc(8 * var(--u));
  }
</style>
