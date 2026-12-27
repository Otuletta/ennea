<script lang="ts">
  import { LESSONS, type Technique } from '@sudoku/model';

  import Figures from '../../components/Figures.svelte';
  import type { Figure } from '../../components/lineup';
  import { layout } from '../../layout/layout.svelte';
  import { learntLessons } from '../../lessons/learnt.svelte';
  import { courseText } from '../../text';

  let { lesson = $bindable() }: { lesson: Technique } = $props();

  const size = $derived.by(() => {
    if (layout.isTurned) return 42;
    if (layout.isTall) return 64;
    return layout.isStacked ? 48 : 86;
  });

  function figureOf(at: Technique, index: number): Figure {
    const glyph = String(index + 1);
    if (learntLessons.has(at)) return { glyph, ink: 'navy' };
    return learntLessons.isOpen(at) ? { glyph, ink: 'sand' } : { glyph, look: 'faint' };
  }
</script>

<div class="path" role="group" aria-label={courseText.left(LESSONS.length - learntLessons.count)}>
  {#each LESSONS as at, index (at)}
    <button
      aria-label={courseText.state(at, learntLessons.has(at), learntLessons.isOpen(at))}
      aria-pressed={at === lesson}
      onclick={() => (lesson = at)}
    >
      <Figures figures={[figureOf(at, index)]} {size} still />
    </button>
  {/each}
</div>

<style>
  .path {
    position: absolute;
    top: calc(100 * var(--u));
    right: calc(44 * var(--u));
    left: calc(500 * var(--u));
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    grid-auto-rows: calc(150 * var(--u));
  }

  button {
    position: relative;
    display: grid;
    place-items: center;
  }

  button::before {
    content: '';
    position: absolute;
    inset: calc(9 * var(--u)) calc(14 * var(--u));
    border-radius: calc(32 * var(--u));
    background: var(--chip);
    opacity: 0;
    scale: 0.86;
    transition:
      opacity 0.2s ease,
      scale 0.35s var(--bounce);
  }

  button > :global(svg) {
    position: relative;
    transition: translate 0.35s var(--bounce);
  }

  button[aria-pressed='true']::before {
    opacity: 1;
    scale: 1;
  }

  @media (hover: hover) {
    button:hover > :global(svg) {
      translate: 0 calc(-4 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .path {
    position: static;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    grid-auto-rows: max(44px, calc(76 * var(--u)));
    margin: auto 0;

    & button::before {
      inset: calc(2 * var(--u));
      border-radius: calc(20 * var(--u));
    }
  }

  @media (max-height: 620px) {
    :global([data-layout~='upright']) .path {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
  }

  :global([data-layout='tall']) .path {
    grid-auto-rows: calc(92 * var(--u));

    & button::before {
      inset: calc(3 * var(--u)) calc(10 * var(--u));
    }
  }

  :global([data-layout~='turned']) .path {
    top: 0;
    right: calc(-6 * var(--u));
    left: auto;
    grid-auto-rows: calc(78 * var(--u));
    width: calc(430 * var(--u));

    & button::before {
      inset: calc(2 * var(--u)) calc(6 * var(--u));
      border-radius: calc(16 * var(--u));
    }
  }
</style>
