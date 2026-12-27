<script lang="ts">
  import { untrack } from 'svelte';
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  let { at }: { at: number } = $props();

  let lens: HTMLElement;
  let followed = -1;
  let isPlaced = $state(false);

  const box = new Spring({ x: 0, y: 0, width: 0, height: 0 }, { stiffness: 0.16, damping: 0.72 });
  const isMissing = $derived(at < 0);

  function chosen(): HTMLElement | undefined {
    return lens.parentElement!.querySelectorAll<HTMLElement>(':scope > button')[followed];
  }

  function follow(instant: boolean) {
    const button = chosen();
    if (!button) return;
    const { offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height } = button;
    box.set({ x, y, width, height }, { instant: instant || prefersReducedMotion.current });
    isPlaced = true;
  }

  $effect(() => {
    followed = at;
    if (at >= 0) follow(untrack(() => !isPlaced));
  });

  $effect(() => {
    let isFirst = true;
    const watch = new ResizeObserver(() => {
      if (!isFirst) follow(true);
      isFirst = false;
    });
    watch.observe(lens.parentElement!);
    return () => watch.disconnect();
  });
</script>

<i
  bind:this={lens}
  class={{ missing: isMissing || !isPlaced }}
  aria-hidden="true"
  style:width="{box.current.width}px"
  style:height="{box.current.height}px"
  style:transform="translate({box.current.x}px, {box.current.y}px)"
></i>

<style>
  i {
    position: absolute;
    top: 0;
    left: 0;
    z-index: -1;
    border-radius: var(--lens-round, 999px);
    background: var(--lens, var(--fill));
    box-shadow: var(--lens-shadow, none);
    pointer-events: none;
    transition: opacity 0.25s ease;
  }

  .missing {
    opacity: 0;
  }
</style>
