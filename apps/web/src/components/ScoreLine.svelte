<script lang="ts">
  import { untrack } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion, Tween } from 'svelte/motion';

  import type { Score } from '../engine';
  import { numeral, text } from '../text/es';
  import { land } from './transitions';

  interface Props {
    score: Score;
    counting?: boolean;
    isRecord?: boolean;
  }

  let { score, counting = false, isRecord = false }: Props = $props();

  const total = new Tween(
    untrack(() => score.total),
    { easing: cubicOut },
  );
  const climbed = $derived(score.climb ? score.climb.taken / score.climb.needed : 1);

  $effect(() => {
    const duration = prefersReducedMotion.current ? 0 : counting ? 500 : 1_400;
    void total.set(score.total, { duration });
  });
</script>

<div class="score" role="img" aria-label={text.score(score, counting, isRecord)}>
  <b>{numeral(Math.round(total.current))}</b>
  <span>{text.pointsUnit(score.total)}</span>
  {#if counting}
    <i style:--climbed={climbed}>
      {#key score.multiplier}<em in:land>×{score.multiplier}</em>{/key}
    </i>
  {:else if isRecord}
    <strong in:land={{ delay: 1_300 }}>{text.record}</strong>
  {/if}
</div>

<style>
  .score {
    display: flex;
    align-items: center;
    gap: calc(8 * var(--u));
    margin-bottom: calc(10 * var(--u));
    white-space: nowrap;
  }

  b {
    font-size: max(20px, calc(34 * var(--u)));
    font-weight: 400;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
    letter-spacing: -0.01em;
    color: var(--ink);
  }

  i {
    display: grid;
    place-items: center;
    width: max(30px, calc(42 * var(--u)));
    aspect-ratio: 1;
    margin-left: calc(6 * var(--u));
    font-style: normal;
  }

  i::before {
    content: '';
    grid-area: 1 / 1;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: conic-gradient(var(--ink) calc(var(--climbed) * 1turn), var(--rule) 0);
    mask: radial-gradient(closest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px));
  }

  strong {
    padding: calc(3 * var(--u)) calc(14 * var(--u));
    border-radius: 100px;
    font-size: max(13px, calc(17 * var(--u)));
    font-weight: 700;
    color: var(--lens-ink);
    background: var(--lens);
  }

  em {
    grid-area: 1 / 1;
    font-size: max(12px, calc(17 * var(--u)));
    font-style: normal;
    font-weight: 700;
    color: var(--ink);
  }

  :global([data-layout~='phone']) {
    .score {
      margin-bottom: calc(4 * var(--u));
    }
  }

  :global([data-layout~='upright']) .score {
    justify-content: flex-end;
  }

  :global([data-layout~='turned']) .score {
    flex-wrap: wrap;
  }
</style>
