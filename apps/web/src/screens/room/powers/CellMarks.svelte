<script lang="ts">
  import Icon from '../../../components/Icon.svelte';
  import { land, dissolve } from '../../../components/transitions';
  import { columnOf, rowOf } from '../../../play/cells';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { powersText as text } from '../../../text/powers';

  const FUSE = 20_000;

  let { arsenal }: { arsenal: Arsenal } = $props();

  const seconds = $derived(Math.ceil(arsenal.untilRelief / 1000));
</script>

{#if arsenal.golden !== null}
  {#key arsenal.golden}
    <div
      class="spot golden"
      style:--x={columnOf(arsenal.golden)}
      style:--y={rowOf(arsenal.golden)}
      in:land={{ duration: 700 }}
      out:dissolve
    >
      <i><Icon name="wildcard" size={18} /></i>
    </div>
  {/key}
{/if}

{#if arsenal.spotlight !== null}
  {#key arsenal.spotlight}
    <div
      class="spot spotlight"
      style:--x={columnOf(arsenal.spotlight)}
      style:--y={rowOf(arsenal.spotlight)}
      out:dissolve
    >
      <div class="beam"></div>
    </div>
  {/key}
{/if}

{#if arsenal.bomb !== null}
  <div
    class={['spot', 'bomb', { urgent: seconds <= 6 }]}
    role="timer"
    aria-label={text.ticking(seconds)}
    style:--x={columnOf(arsenal.bomb)}
    style:--y={rowOf(arsenal.bomb)}
    style:--left={arsenal.untilRelief / FUSE}
    in:land={{ duration: 520 }}
  >
    <svg viewBox="0 0 76 76" aria-hidden="true">
      <rect x="5" y="5" width="66" height="66" rx="20" pathLength="1" />
    </svg>
    <i><Icon name="bomb" size={22} /><b>{seconds}</b></i>
  </div>
{/if}

<style>
  .spot {
    position: absolute;
    top: calc(var(--y) * 100% / 9);
    left: calc(var(--x) * 100% / 9);
    width: calc(100% / 9);
    height: calc(100% / 9);
    pointer-events: none;
  }

  .spot i {
    position: absolute;
    display: flex;
    align-items: center;
    font-style: normal;
  }

  .golden::before {
    content: '';
    position: absolute;
    inset: calc(5 * var(--u));
    border: calc(2.5 * var(--u)) solid var(--gold);
    border-radius: calc(20 * var(--u));
    background: linear-gradient(
      115deg,
      color-mix(in srgb, var(--gold) 14%, transparent) 30%,
      color-mix(in srgb, var(--gold) 62%, transparent) 50%,
      color-mix(in srgb, var(--gold) 14%, transparent) 70%
    );
    background-size: 300% 100%;
    box-shadow: 0 0 calc(26 * var(--u)) color-mix(in srgb, var(--gold) 55%, transparent);
    animation: sheen 2.2s linear infinite;
  }

  .golden i {
    top: calc(-3 * var(--u));
    right: calc(-3 * var(--u));
    padding: calc(4 * var(--u));
    border-radius: 50%;
    background: var(--gold);
    color: var(--sheet-solid);
    animation: sway 2.2s ease-in-out infinite;
  }

  .spotlight::before {
    content: '';
    position: absolute;
    inset: calc(4 * var(--u));
    border-radius: calc(20 * var(--u));
    background: radial-gradient(
      circle,
      color-mix(in srgb, var(--gold) 46%, transparent),
      color-mix(in srgb, var(--gold) 10%, transparent) 76%
    );
    box-shadow:
      inset 0 0 0 calc(2 * var(--u)) var(--gold),
      0 0 calc(40 * var(--u)) color-mix(in srgb, var(--gold) 60%, transparent);
    animation: breathe 1.8s ease-in-out infinite;
  }

  .beam {
    position: absolute;
    bottom: 40%;
    left: -10%;
    width: 120%;
    height: calc(var(--y) * 100% + 140%);
    background: linear-gradient(transparent, color-mix(in srgb, var(--gold) 40%, transparent));
    clip-path: polygon(44% 0, 56% 0, 100% 100%, 0 100%);
    transform-origin: top;
    animation: swing 0.9s var(--glide);
  }

  .bomb {
    --alarm: var(--wrong);

    animation: throb 0.9s ease-in-out infinite;
  }

  .urgent {
    animation-duration: 0.36s;
  }

  svg {
    position: absolute;
    inset: 0;
    overflow: visible;
  }

  rect {
    fill: color-mix(in srgb, var(--alarm) 14%, transparent);
    stroke: var(--alarm);
    stroke-width: 3.4;
    stroke-linecap: round;
    stroke-dasharray: var(--left) 1;
    transition: stroke-dasharray 0.12s linear;
  }

  .bomb i {
    top: calc(-9 * var(--u));
    right: calc(-9 * var(--u));
    gap: calc(2 * var(--u));
    padding: calc(3 * var(--u)) calc(8 * var(--u)) calc(3 * var(--u)) calc(5 * var(--u));
    border-radius: calc(20 * var(--u));
    background: var(--alarm);
    color: var(--sheet-solid);
  }

  .bomb[style*='--x: 8'] i {
    right: 0;
  }

  .bomb[style*='--y: 0;'] i {
    top: calc(2 * var(--u));
  }

  b {
    font-size: max(11px, calc(17 * var(--u)));
    font-weight: 750;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
  }

  @keyframes sheen {
    from {
      background-position: 130% 0;
    }

    to {
      background-position: -30% 0;
    }
  }

  @keyframes sway {
    50% {
      rotate: 36deg;
      scale: 1.12;
    }
  }

  @keyframes breathe {
    50% {
      opacity: 0.62;
    }
  }

  @keyframes swing {
    from {
      opacity: 0;
      rotate: -26deg;
    }

    55% {
      rotate: 9deg;
    }
  }

  @keyframes throb {
    50% {
      transform: scale(1.055);
    }
  }
</style>
