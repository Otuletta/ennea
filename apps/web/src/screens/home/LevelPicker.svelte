<script lang="ts">
  import type { Level } from '@sudoku/model';

  import RoundButton from '../../components/RoundButton.svelte';
  import { LEVELS, LEVEL_DETAILS, text } from '../../text';

  interface Props {
    level: Level;
    onstep: (step: 1 | -1) => void;
    onplay: () => void;
  }

  let { level, onstep, onplay }: Props = $props();

  const STEPS: Record<string, 1 | -1> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
  };

  function steer(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const step = STEPS[event.key];
    if (step) onstep(step);
    else if (event.key === 'Enter' && event.target === document.body) onplay();
    else return;
    event.preventDefault();
  }
</script>

<svelte:window onkeydown={steer} />

<div class="levels" role="group" aria-label={text.levels}>
  <div class="level" aria-live="polite" style:--letters={LEVELS[level].length}>
    <h1>{LEVELS[level]}</h1>
    <p>{LEVEL_DETAILS[level]}</p>
  </div>
  <RoundButton icon="back" label={text.previousLevel} onclick={() => onstep(-1)} />
  <RoundButton icon="forward" label={text.nextLevel} onclick={() => onstep(1)} />
</div>

<style>
  .levels {
    display: grid;
    grid-template-columns: auto auto 1fr;
    gap: calc(20 * var(--u)) calc(8 * var(--u));
    margin-left: calc(-15 * var(--u));
  }

  .level {
    grid-column: 1 / -1;
    margin-left: calc(15 * var(--u));
  }

  h1,
  p {
    margin: 0;
  }

  h1 {
    margin-left: calc(-4 * var(--u));
    font-size: calc(min(104, 1000 / var(--letters)) * var(--u));
    line-height: calc(104 * var(--u));
    letter-spacing: -0.03em;
    white-space: nowrap;
  }

  p {
    margin-top: calc(12 * var(--u));
    font-size: max(14px, calc(25 * var(--u)));
    line-height: 1.35;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .levels {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0;
      margin: 0 calc(-8 * var(--u));
      height: calc(84 * var(--u));
    }

    .levels > :global(button:first-of-type) {
      order: -1;
    }

    .level {
      margin: 0;
      text-align: center;
    }

    h1 {
      margin: 0;
      font-size: calc(min(50, 560 / var(--letters)) * var(--u));
      line-height: 1;
      letter-spacing: -0.02em;
    }

    p {
      margin-top: calc(4 * var(--u));
      font-size: max(13px, calc(16 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .levels {
      gap: 0;
      margin-left: calc(-12 * var(--u));
    }

    .level {
      margin-left: calc(12 * var(--u));
    }

    h1 {
      margin-left: calc(-1 * var(--u));
      font-size: calc(46 * var(--u));
      line-height: 1.04;
    }

    p {
      margin-top: calc(2 * var(--u));
      font-size: max(13px, calc(16 * var(--u)));
    }
  }
</style>
