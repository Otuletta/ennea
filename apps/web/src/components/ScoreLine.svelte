<script lang="ts">
  import { untrack } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion, Tween } from 'svelte/motion';

  import type { Score } from '../engine';
  import { numeral, text } from '../text';
  import { land } from './transitions';

  let { score, counting = false }: { score: Score; counting?: boolean } = $props();

  const total = new Tween(
    untrack(() => score.total),
    { easing: cubicOut },
  );
  const streak = $derived(score.climb ? score.climb.taken / score.climb.needed : 1);

  $effect(() => {
    const duration = prefersReducedMotion.current ? 0 : counting ? 500 : 1_400;
    void total.set(score.total, { duration });
  });
</script>

<div class="score" role="img" aria-label={text.score(score, counting, false)}>
  <b>{numeral(Math.round(total.current))}</b>
  {#if counting}
    {#key score.multiplier}<em in:land>×{score.multiplier}</em>{/key}
    <i><i style:width="{streak * 100}%"></i></i>
  {:else}
    {text.pointsUnit(score.total)}
  {/if}
</div>

<style>
  .score {
    display: flex;
    align-items: center;
    gap: 0.45em;
    font-size: max(15px, calc(26 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1.3;
    white-space: nowrap;
  }

  b {
    font-weight: 650;
  }

  em {
    font-style: normal;
    font-weight: 650;
    color: var(--streak);
  }

  .score > i {
    display: block;
    width: calc(96 * var(--u));
    height: calc(6 * var(--u));
    margin-left: calc(4 * var(--u));
    overflow: hidden;
    border-radius: 9px;
    background: var(--rule);
  }

  i > i {
    display: block;
    height: 100%;
    border-radius: 9px;
    background: var(--accent);
    transition: width 0.4s var(--glide);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .score {
      font-size: max(14px, calc(17 * var(--u)));
    }

    .score > i {
      width: calc(62 * var(--u));
      height: calc(5 * var(--u));
      margin: 0;
    }
  }

  :global([data-layout='tall']) .score {
    font-size: calc(20 * var(--u));
  }

  :global([data-layout~='turned']) .score > i {
    width: calc(44 * var(--u));
  }
</style>
