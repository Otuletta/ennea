<script lang="ts">
  import { fade } from 'svelte/transition';

  import Painting from '../../../components/Painting.svelte';
  import type { Look } from '../../../effects/look';
  import { smooth } from '../../../effects/motion';
  import type { Brush } from '../../../effects/strokes';
  import { warmth } from '../../../effects/things';
  import type { Arsenal } from '../../../room/arsenal.svelte';

  const SIDE = 660;

  let { arsenal }: { arsenal: Arsenal } = $props();

  function heat(brush: Brush, look: Look, seconds: number, left: number) {
    const amount = smooth(0.1, 1, seconds) * (1 - left) * 0.62;
    warmth(brush, look, { x: 0, y: 0, width: SIDE, height: SIDE }, amount, seconds);
  }
</script>

{#if arsenal.feverLeft > 0}
  <div class="halo" aria-hidden="true" transition:fade={{ duration: 800 }}></div>
  <div class="heat">
    <Painting width={SIDE} pace={40} still={2} sharpness={1.5} leaves={800} draw={heat} />
  </div>
{/if}

<style>
  div {
    position: absolute;
    pointer-events: none;
  }

  .halo {
    z-index: -1;
    inset: calc(-0.2 * var(--b));
    border-radius: calc(0.6 * var(--b));
    background: var(--ember);
    filter: blur(calc(0.2 * var(--b)));
    opacity: 0.6;
  }

  .heat {
    inset: 0;
    overflow: hidden;
    border-radius: calc(0.22 * var(--b));
  }
</style>
