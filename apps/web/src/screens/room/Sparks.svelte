<script lang="ts">
  import { columnOf, rowOf } from '../../play/cells';
  import type { Match, Spark } from '../../room/match.svelte';
  import { techniqueName } from '../../text/lessons';

  const LIFETIME: Record<Spark['kind'], number> = { glint: 1_100, award: 1_500, ping: 2_000 };
  const NOTABLE = 30;

  let { match }: { match: Match } = $props();

  function expire({ id, kind }: Spark) {
    return () => {
      const timer = setTimeout(() => match.endSpark(id), LIFETIME[kind]);
      return () => clearTimeout(timer);
    };
  }
</script>

{#each match.sparks as spark (spark.id)}
  <div
    class={['spark', spark.kind, { low: rowOf(spark.cell) === 0 }]}
    style:--tint={spark.tint}
    style:--x={columnOf(spark.cell)}
    style:--y={rowOf(spark.cell)}
    style:--life="{LIFETIME[spark.kind]}ms"
    {@attach expire(spark)}
  >
    {#if spark.award}
      <span>
        +{spark.award.points}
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
    flex-direction: column;
    align-items: center;
    font-size: calc(26 * var(--u));
    font-weight: 750;
    line-height: 1.05;
    white-space: nowrap;
    text-shadow: 0 calc(2 * var(--u)) calc(12 * var(--u)) var(--shade);
    animation: float var(--life) var(--glide) both;
  }

  .award.low span {
    --drift: -1;
  }

  small {
    font-size: calc(15 * var(--u));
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
    22%,
    70% {
      opacity: 1;
      transform: translateY(calc(-56 * var(--u) * var(--drift, 1))) scale(1);
    }
    100% {
      opacity: 0;
      transform: translateY(calc(-78 * var(--u) * var(--drift, 1)));
    }
  }
</style>
