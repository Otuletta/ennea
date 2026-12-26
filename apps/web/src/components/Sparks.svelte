<script lang="ts">
  import { columnOf, middleOf, rowOf } from '../play/cells';
  import type { Spark, Sparks } from '../play/sparks.svelte';
  import { tintOf } from '../ropes/colors';
  import { techniqueName } from '../text';

  const LIFETIME: Record<Spark['kind'], number> = { glint: 1_100, award: 1_400, ping: 2_000 };
  const NOTABLE = 30;

  let { sparks }: { sparks: Sparks } = $props();

  function edgeOf(cell: number) {
    const column = columnOf(cell);
    return { low: rowOf(cell) === 0, first: column === 0, last: column === 8 };
  }

  function expire({ id, kind }: Spark) {
    return () => {
      const timer = setTimeout(() => sparks.end(id), LIFETIME[kind]);
      return () => clearTimeout(timer);
    };
  }
</script>

{#each sparks.list as spark (spark.id)}
  <div
    class={['spark', spark.kind, edgeOf(spark.cell)]}
    style:--tint={tintOf(spark.color)}
    style:--x={middleOf(columnOf(spark.cell)) - 0.5}
    style:--y={middleOf(rowOf(spark.cell)) - 0.5}
    style:--life="{LIFETIME[spark.kind]}ms"
    {@attach expire(spark)}
  >
    {#if spark.award}
      <span>
        +{spark.award.points * spark.award.multiplier}
        {#if spark.award.points >= NOTABLE}<small>
            {techniqueName(spark.award.technique)}
          </small>{/if}
      </span>
    {:else if spark.kind === 'ping'}
      <i></i><i></i><i></i>
    {/if}
  </div>
{/each}

<style>
  .spark {
    position: absolute;
    top: calc(var(--y) * var(--b));
    left: calc(var(--x) * var(--b));
    display: grid;
    place-items: center;
    width: calc(100% / 9);
    height: calc(100% / 9);
    color: var(--tint);
    pointer-events: none;
  }

  .glint::before,
  i {
    content: '';
    position: absolute;
    inset: calc(0.05 * var(--b));
    border: calc(0.035 * var(--b)) solid currentColor;
    border-radius: calc(0.19 * var(--b));
    opacity: 0;
    animation: ripple var(--life) var(--glide);
  }

  .glint::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(circle, currentColor, transparent 68%);
    opacity: 0;
    animation: flash var(--life) ease-out;
  }

  .ping i {
    animation-duration: 1.1s;
  }

  .ping i:nth-child(2) {
    animation-delay: 0.28s;
  }

  .ping i:nth-child(3) {
    animation-delay: 0.56s;
  }

  .award span {
    display: flex;
    align-items: baseline;
    gap: calc(6 * var(--u));
    padding: calc(4 * var(--u)) calc(10 * var(--u));
    border-radius: 999px;
    font-size: max(12px, calc(20 * var(--u)));
    line-height: 1.15;
    white-space: nowrap;
    background: var(--sheet);
    color: var(--ink);
    box-shadow: 0 calc(3 * var(--u)) calc(10 * var(--u)) var(--shade);
    animation: float var(--life) var(--glide) both;
  }

  .award.low span {
    --drift: -1;
  }

  .award.first {
    justify-items: start;
  }

  .award.last {
    justify-items: end;
  }

  small {
    font-size: max(12px, calc(16 * var(--u)));
  }

  @keyframes ripple {
    0% {
      opacity: 1;
      transform: scale(0.7);
    }
    100% {
      opacity: 0;
      transform: scale(1.7);
    }
  }

  @keyframes flash {
    12% {
      opacity: 0.7;
    }
  }

  @keyframes float {
    0% {
      opacity: 0;
      transform: translateY(0) scale(0.6);
    }
    20%,
    75% {
      opacity: 1;
      transform: translateY(calc(-46 * var(--u) * var(--drift, 1))) scale(1);
    }
    100% {
      opacity: 0;
      transform: translateY(calc(-52 * var(--u) * var(--drift, 1)));
    }
  }
</style>
