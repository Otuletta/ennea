<script lang="ts" module>
  import { Spring } from 'svelte/motion';

  const light = new Spring({ x: 68, y: 30 }, { stiffness: 0.05, damping: 0.9 });
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';

  let { children }: { children: Snippet } = $props();

  let slab: HTMLElement;

  function followPointer({ clientX, clientY }: PointerEvent) {
    if (prefersReducedMotion.current) return;
    const { left, top, width, height } = slab.getBoundingClientRect();
    light.target = { x: ((clientX - left) / width) * 100, y: ((clientY - top) / height) * 100 };
  }
</script>

<svelte:window onpointermove={followPointer} />

<div
  bind:this={slab}
  class="slab"
  style:--light-x="{light.current.x}%"
  style:--light-y="{light.current.y}%"
>
  {@render children()}
</div>

<style>
  .slab {
    --part: slab;

    position: relative;
    width: calc(684 * var(--u));
    height: calc(684 * var(--u));
    border-radius: calc(40 * var(--u));
    overflow: hidden;
    isolation: isolate;
    user-select: none;
    background:
      radial-gradient(
        circle calc(340 * var(--u)) at var(--light-x) var(--light-y),
        var(--halo),
        transparent
      ),
      var(--slab);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair),
      0 calc(50 * var(--u)) calc(110 * var(--u)) calc(-20 * var(--u)) var(--shade);
  }
</style>
