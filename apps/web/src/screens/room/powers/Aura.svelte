<script lang="ts">
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion } from 'svelte/motion';
  import { fade, scale } from 'svelte/transition';

  import type { Arsenal } from '../../../room/arsenal.svelte';

  let { arsenal }: { arsenal: Arsenal } = $props();

  const isShielded = $derived(arsenal.armed.includes('shield'));
  const isMirrored = $derived(arsenal.armed.includes('mirror'));

  function lay(_: Element) {
    return {
      duration: prefersReducedMotion.current ? 0 : 1_300,
      easing: cubicOut,
      css: (t: number) => `clip-path: inset(${(1 - t) * 100}% 0 0 0)`,
    };
  }
</script>

{#if arsenal.feverLeft > 0}
  <div class="fever" aria-hidden="true" transition:fade={{ duration: 800 }}></div>
{/if}
{#if isShielded}
  <div class="shield" aria-hidden="true" in:lay out:scale={{ start: 1.06, duration: 700 }}></div>
{/if}
{#if isMirrored}
  <div class="mirror" aria-hidden="true" transition:fade={{ duration: 420 }}><i></i></div>
{/if}

<style>
  div {
    position: absolute;
    pointer-events: none;
  }

  .fever {
    z-index: -1;
    inset: calc(-0.34 * var(--b));
    border-radius: calc(0.6 * var(--b));
    background: var(--ember);
    filter: blur(calc(0.17 * var(--b)));
    animation: breathe 2.6s ease-in-out infinite;
  }

  .shield {
    inset: calc(-0.13 * var(--b));
    border: max(2px, calc(0.055 * var(--b))) solid var(--fill);
    border-radius: calc(0.34 * var(--b));
  }

  .mirror {
    inset: 0;
    overflow: hidden;
    border-radius: calc(0.2 * var(--b));
  }

  i {
    position: absolute;
    inset: -20% auto -20% 0;
    width: 46%;
    background: linear-gradient(
      to right,
      transparent,
      color-mix(in srgb, var(--rime) 60%, transparent) 45%,
      color-mix(in srgb, var(--rime) 26%, transparent) 60%,
      transparent
    );
    animation: gleam 4.6s ease-in-out infinite;
  }

  @keyframes breathe {
    50% {
      opacity: 0.35;
    }
  }

  @keyframes gleam {
    from {
      transform: translateX(-130%) skewX(-18deg);
    }

    34%,
    to {
      transform: translateX(330%) skewX(-18deg);
    }
  }
</style>
