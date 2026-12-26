<script lang="ts">
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion } from 'svelte/motion';
  import { fade, scale } from 'svelte/transition';

  import { blockOf, columnOf, middleOf, rowOf } from '../../../play/cells';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import type { Match } from '../../../room/match.svelte';
  import Rope from '../../../ropes/Rope.svelte';
  import Cracks from './Cracks.svelte';

  const CLOUDS = [
    { x: -8, y: 4, width: 70, height: 56 },
    { x: 38, y: -10, width: 72, height: 58 },
    { x: 26, y: 22, width: 84, height: 50 },
    { x: -14, y: 34, width: 78, height: 54 },
    { x: 34, y: 50, width: 76, height: 56 },
    { x: 2, y: 60, width: 70, height: 48 },
    { x: 10, y: 26, width: 60, height: 40 },
  ];
  const TUG = [0, 5, -4, 2, 0];

  let { match, arsenal }: { match: Match; arsenal: Arsenal } = $props();

  let ties = $state<HTMLElement>();

  const { selected } = $derived(match);
  const isInFog = $derived(blockOf(selected) === arsenal.foggedBlock);

  $effect(() => {
    if (match.refusals === 0 || prefersReducedMotion.current) return;
    const frames = TUG.map((step) => ({ transform: `translateX(${step}%)` }));
    ties?.animate(frames, { duration: 340, easing: 'ease-out' });
  });

  function draw(_: Element, { from, delay }: { from: 'top' | 'left'; delay: number }) {
    return {
      delay: prefersReducedMotion.current ? 0 : delay,
      duration: prefersReducedMotion.current ? 0 : 650,
      easing: cubicOut,
      css: (_t: number, hidden: number) =>
        `clip-path: inset(0 ${from === 'left' ? hidden * 100 : 0}% ${from === 'top' ? hidden * 100 : 0}% 0)`,
    };
  }
</script>

{#if arsenal.foggedBlock !== null}
  <div
    class="block fog"
    aria-hidden="true"
    style:--x={arsenal.foggedBlock % 3}
    style:--y={Math.floor(arsenal.foggedBlock / 3)}
    transition:fade={{ duration: 1_000 }}
  >
    <div class="bank"></div>
    {#each CLOUDS as { x, y, width, height }, order (order)}
      <i
        style:left="{x}%"
        style:top="{y}%"
        style:width="{width}%"
        style:height="{height}%"
        style:--order={order}
      ></i>
    {/each}
  </div>
  {#if isInFog}
    <div
      class="torch"
      aria-hidden="true"
      style:--x={middleOf(columnOf(selected))}
      style:--y={middleOf(rowOf(selected))}
    ></div>
  {/if}
{/if}

{#if arsenal.lockedBlock !== null}
  <div
    class="block lock"
    aria-hidden="true"
    style:--x={arsenal.lockedBlock % 3}
    style:--y={Math.floor(arsenal.lockedBlock / 3)}
    in:fade={{ duration: 300 }}
    out:scale={{ start: 1.25, duration: 600 }}
    bind:this={ties}
  >
    <div class="upright" in:draw={{ from: 'top', delay: 0 }}><Rope name="end-upright" /></div>
    <div class="flat" in:draw={{ from: 'left', delay: 250 }}><Rope name="tied-flat" /></div>
  </div>
{/if}

{#if arsenal.isDark}
  <div
    class="night"
    aria-hidden="true"
    style:--x={middleOf(columnOf(selected))}
    style:--y={middleOf(rowOf(selected))}
    transition:fade={{ duration: 900 }}
  >
    <i></i>
  </div>
{/if}

{#if arsenal.trouble?.type === 'thinIce'}<Cracks cell={selected} />{/if}

{#if arsenal.trouble?.type === 'burn'}
  <div class="heat" aria-hidden="true" transition:fade={{ duration: 600 }}></div>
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

  .bank {
    position: absolute;
    inset: 1%;
    border-radius: calc(0.5 * var(--b));
    background: var(--cloud);
    filter: blur(calc(0.09 * var(--b)));
  }

  .fog i {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(closest-side, var(--cloud-lit) 45%, transparent);
    opacity: 0.92;
    animation: drift calc(3.4s + var(--order) * 0.7s) ease-in-out calc(var(--order) * -0.9s)
      infinite alternate;
  }

  .fog i:nth-of-type(even) {
    background: radial-gradient(closest-side, var(--cloud) 45%, transparent);
  }

  .torch {
    position: absolute;
    top: calc((var(--y) - 0.45) * var(--b));
    left: calc((var(--x) - 0.45) * var(--b));
    width: calc(0.9 * var(--b));
    height: calc(0.9 * var(--b));
    border-radius: calc(0.19 * var(--b));
    background: color-mix(in srgb, var(--chosen) 72%, transparent);
    box-shadow: inset 0 0 0 calc(0.034 * var(--b)) var(--chosen-rim);
    pointer-events: none;
  }

  .lock::before {
    content: '';
    position: absolute;
    inset: 3%;
    border-radius: calc(0.2 * var(--b));
    background: color-mix(in srgb, var(--ground) 62%, transparent);
  }

  .upright,
  .flat {
    position: absolute;
    overflow: hidden;
  }

  .upright {
    inset: calc(-0.2 * var(--b)) auto calc(-0.2 * var(--b)) 50%;
    width: calc(1.04 * var(--b));
    margin-left: calc(-0.52 * var(--b));
    mask-image: linear-gradient(transparent, #000 7% 93%, transparent);
  }

  .upright > :global(img) {
    position: absolute;
    bottom: -120%;
    width: 100%;
    height: auto;
  }

  .flat {
    inset: 50% calc(-0.2 * var(--b)) auto;
    height: calc(1.9 * var(--b));
    margin-top: calc(-0.95 * var(--b));
    mask-image: linear-gradient(to right, transparent, #000 7% 93%, transparent);
  }

  .flat > :global(img) {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 142%;
    height: auto;
    translate: -50% -52%;
  }

  .night {
    position: absolute;
    inset: calc(-0.02 * var(--b));
    overflow: hidden;
    border-radius: calc(0.24 * var(--b));
    pointer-events: none;
  }

  .night i {
    position: absolute;
    top: calc((var(--y) - 12) * var(--b));
    left: calc((var(--x) - 12) * var(--b));
    width: calc(24 * var(--b));
    height: calc(24 * var(--b));
    background: radial-gradient(
      circle,
      transparent calc(0.62 * var(--b)),
      var(--night) calc(1.9 * var(--b))
    );
    transition:
      top 0.34s var(--glide),
      left 0.34s var(--glide);
  }

  .heat {
    position: absolute;
    inset: 0;
    border-radius: calc(0.2 * var(--b));
    background: linear-gradient(
      transparent 52%,
      color-mix(in srgb, var(--flame) 38%, transparent) 104%
    );
    pointer-events: none;
    animation: smoulder 1.6s ease-in-out infinite alternate;
  }

  @keyframes drift {
    from {
      transform: translate(-7%, -4%) scale(0.96);
    }

    to {
      transform: translate(9%, 5%) scale(1.06);
    }
  }

  @keyframes smoulder {
    from {
      opacity: 0.55;
    }
  }
</style>
