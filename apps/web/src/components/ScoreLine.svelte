<script lang="ts">
  import { untrack } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion, Tween } from 'svelte/motion';

  import type { Score } from '../engine';
  import { numeral, text } from '../text';
  import { land } from './transitions';

  interface Props {
    score: Score;
    counting?: boolean;
    isRecord?: boolean;
    bare?: boolean;
  }

  let { score, counting = false, isRecord = false, bare = false }: Props = $props();

  const total = new Tween(
    untrack(() => score.total),
    { easing: cubicOut },
  );

  $effect(() => {
    const duration = prefersReducedMotion.current ? 0 : counting ? 500 : 1_400;
    void total.set(score.total, { duration });
  });
</script>

<div class="score" role="img" aria-label={text.score(score, counting, isRecord)}>
  {numeral(Math.round(total.current))}
  {#if !bare}{text.pointsUnit(score.total)}{/if}
  {#if counting}
    {#key score.multiplier}<em in:land>×{score.multiplier}</em>{/key}
  {:else if isRecord}
    <em in:land={{ delay: 1_300 }}>{text.record}</em>
  {/if}
</div>

<style>
  .score {
    display: flex;
    gap: 0.3em;
    font-size: max(14px, calc(22 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    white-space: nowrap;
  }

  em {
    font-style: normal;
    color: var(--mine);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .score {
    font-size: max(14px, calc(18 * var(--u)));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright']) .clock) .score {
    font-size: max(13px, calc(16 * var(--u)));
  }

  :global([data-layout~='turned']) .score {
    font-size: max(13px, calc(16 * var(--u)));
  }
</style>
