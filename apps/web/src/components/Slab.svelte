<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();
</script>

<div class="slab">
  {@render children()}
</div>

<style>
  .slab {
    --part: slab;

    position: relative;
    width: calc(684 * var(--u));
    height: calc(684 * var(--u));
    border-radius: calc(40 * var(--u));
    overflow: clip;
    isolation: isolate;
    user-select: none;
    background:
      radial-gradient(
        circle at center,
        color-mix(in srgb, var(--halo) 62%, transparent),
        color-mix(in srgb, var(--halo) 54%, transparent) 35%,
        color-mix(in srgb, var(--halo) 36%, transparent) 70%,
        color-mix(in srgb, var(--halo) 26%, transparent)
      ),
      var(--slab);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair),
      0 calc(50 * var(--u)) calc(110 * var(--u)) calc(-20 * var(--u)) var(--shade);
  }
</style>
