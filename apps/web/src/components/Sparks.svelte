<script lang="ts">
  import { columnOf, rowOf } from '../play/cells';
  import type { Spark, Sparks } from '../play/sparks.svelte';
  import { techniqueName } from '../text/lessons';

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
    style:--tint={spark.tint}
    style:--x={columnOf(spark.cell)}
    style:--y={rowOf(spark.cell)}
    style:--life="{LIFETIME[spark.kind]}ms"
    {@attach expire(spark)}
  >
    {#if spark.award}
      <span>
        +{spark.award.points * (spark.multiplier ?? 1)}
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
    top: calc(var(--y) * 100% / 9);
    left: calc(var(--x) * 100% / 9);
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
    inset: calc(6 * var(--u));
    border: calc(3 * var(--u)) solid currentColor;
    border-radius: calc(20 * var(--u));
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
    border-radius: calc(16 * var(--u));
    font-size: max(11px, calc(19 * var(--u)));
    font-weight: 750;
    line-height: 1.05;
    white-space: nowrap;
    background: var(--sheet);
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
    font-size: max(11px, calc(15 * var(--u)));
    font-weight: 600;
  }

  @keyframes ripple {
    0% {
      opacity: 1;
      transform: scale(0.7);
    }
    100% {
      opacity: 0;
      transform: scale(2.3);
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
