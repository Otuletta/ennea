<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';
  import { fade } from 'svelte/transition';

  import Icon from '../../../components/Icon.svelte';
  import { land } from '../../../components/transitions';
  import { blockOf, columnOf, rowOf } from '../../../play/cells';
  import type { Match } from '../../../room/match.svelte';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import Cracks from './Cracks.svelte';

  const WISPS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const BARS = [0, 1, 2, 3];
  const RATTLE = [0, -5, 5, -3, 3, 0];

  let { match, arsenal }: { match: Match; arsenal: Arsenal } = $props();

  let padlock = $state<HTMLElement>();

  const isInFog = $derived(blockOf(match.selected) === arsenal.foggedBlock);
  const seconds = $derived(Math.ceil(arsenal.untilRelief / 1000));

  $effect(() => {
    if (match.refusals === 0 || prefersReducedMotion.current) return;
    const rotate = RATTLE.map((angle) => `${angle * 3}deg`);
    padlock?.animate({ rotate }, { duration: 340, easing: 'ease-out' });
  });
</script>

{#if arsenal.foggedBlock !== null}
  <div
    class="block fog"
    aria-hidden="true"
    style:--x={arsenal.foggedBlock % 3}
    style:--y={Math.floor(arsenal.foggedBlock / 3)}
    transition:fade={{ duration: 900 }}
  >
    <div class="bank"></div>
    {#each WISPS as wisp (wisp)}<i style:--wisp={wisp}></i>{/each}
    {#if isInFog}
      <div
        class="torch"
        style:--column={columnOf(match.selected) % 3}
        style:--row={rowOf(match.selected) % 3}
      ></div>
    {/if}
  </div>
{/if}

{#if arsenal.lockedBlock !== null}
  <div
    class="block lock"
    aria-hidden="true"
    style:--x={arsenal.lockedBlock % 3}
    style:--y={Math.floor(arsenal.lockedBlock / 3)}
    out:fade={{ duration: 420 }}
  >
    {#each BARS as bar (bar)}<i style:--bar-at={bar}></i>{/each}
    <div class="padlock" bind:this={padlock} in:land={{ delay: 320, duration: 520 }}>
      <Icon name="lock" size={40} /><b>{seconds}</b>
    </div>
  </div>
{/if}

{#if arsenal.isDark}
  <div class="night" aria-hidden="true" out:fade={{ duration: 700 }}>
    <i style:--x={columnOf(match.selected)} style:--y={rowOf(match.selected)}></i>
  </div>
{/if}

{#if arsenal.trouble?.type === 'thinIce'}<Cracks />{/if}

{#if arsenal.trouble?.type === 'burn'}
  <div class="heat" aria-hidden="true" transition:fade={{ duration: 400 }}></div>
{/if}

<style>
  .block {
    position: absolute;
    top: calc(var(--y) * 100% / 3);
    left: calc(var(--x) * 100% / 3);
    width: calc(100% / 3);
    height: calc(100% / 3);
    pointer-events: none;
  }

  .bank,
  .night,
  .heat {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .fog .bank {
    inset: calc(-16 * var(--u));
    border-radius: calc(46 * var(--u));
    background: var(--fog);
    filter: blur(calc(9 * var(--u)));
  }

  .fog i {
    position: absolute;
    top: calc(-14% + mod(var(--wisp) * 4, 9) * 12%);
    left: calc(-18% + mod(var(--wisp), 3) * 34%);
    width: 70%;
    height: 32%;
    border-radius: 50%;
    background: color-mix(in srgb, white 74%, var(--fog));
    opacity: 0.46;
    filter: blur(calc(13 * var(--u)));
    animation: drift 4.6s ease-in-out calc(var(--wisp) * -1.3s) infinite alternate;
  }

  .fog i:nth-child(odd) {
    animation-direction: alternate-reverse;
  }

  .torch {
    position: absolute;
    top: calc(var(--row) * 100% / 3);
    left: calc(var(--column) * 100% / 3);
    width: calc(100% / 3);
    height: calc(100% / 3);
  }

  .torch::before {
    content: '';
    position: absolute;
    inset: calc(6 * var(--u));
    border: calc(3 * var(--u)) solid var(--lens);
    border-radius: calc(20 * var(--u));
    box-shadow: 0 0 calc(24 * var(--u)) var(--halo);
  }

  .lock {
    overflow: hidden;
    border-radius: calc(18 * var(--u));
    background: color-mix(in srgb, var(--sheet-solid) 46%, transparent);
    box-shadow: inset 0 0 0 calc(3 * var(--u)) var(--rest);
  }

  .lock i {
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(14% + var(--bar-at) * 24%);
    width: calc(9 * var(--u));
    margin-left: calc(-4.5 * var(--u));
    background: linear-gradient(90deg, var(--faint), var(--ink) 40%, var(--faint));
    opacity: 0.74;
    animation: slam 0.34s cubic-bezier(0.5, 0, 0.9, 0.6) calc(var(--bar-at) * 60ms) backwards;
  }

  .padlock {
    position: absolute;
    top: 50%;
    left: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(4 * var(--u));
    min-width: calc(108 * var(--u));
    height: calc(64 * var(--u));
    margin: calc(-32 * var(--u)) 0 0 calc(-54 * var(--u));
    border-radius: calc(32 * var(--u));
    background: var(--sheet-solid);
    box-shadow: inset 0 0 0 calc(2 * var(--u)) var(--rest);
    color: var(--ink);
  }

  .padlock b {
    min-width: 1.3em;
    font-size: max(14px, calc(26 * var(--u)));
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }

  .night {
    overflow: hidden;
    border-radius: inherit;
    animation: flicker 0.9s linear;
  }

  .night i {
    position: absolute;
    top: -100%;
    left: -100%;
    width: 300%;
    height: 300%;
    background: radial-gradient(circle, transparent 3%, var(--night) 9%);
    translate: calc((var(--x) - 4) * 100% / 27) calc((var(--y) - 4) * 100% / 27);
    transition: translate 0.34s var(--glide);
  }

  .heat {
    border-radius: inherit;
    background: linear-gradient(
      transparent 52%,
      color-mix(in srgb, var(--fire) 40%, transparent) 104%
    );
    box-shadow: inset 0 0 calc(70 * var(--u)) color-mix(in srgb, var(--fire) 46%, transparent);
    animation: smoulder 0.8s ease-in-out infinite alternate;
  }

  @keyframes drift {
    to {
      translate: 26% 14%;
      scale: 1.2;
    }
  }

  @keyframes slam {
    from {
      translate: 0 -100%;
    }
  }

  @keyframes flicker {
    0%,
    22%,
    46% {
      opacity: 0;
    }

    12%,
    34%,
    60% {
      opacity: 1;
    }
  }

  @keyframes smoulder {
    from {
      opacity: 0.66;
    }
  }
</style>
