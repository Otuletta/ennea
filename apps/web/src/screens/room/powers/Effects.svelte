<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';

  import { lookFor } from '../../../effects/look';
  import { prepare } from '../../../effects/pictures';
  import { Stage } from '../../../effects/stage';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { theme } from '../../../theme/theme.svelte';

  let { arsenal }: { arsenal: Arsenal } = $props();

  let canvas: HTMLCanvasElement;

  $effect(() => {
    void prepare(['freeze', ...arsenal.deck.hazards, ...arsenal.deck.boosts]);
  });

  $effect(() => {
    if (prefersReducedMotion.current) return;
    const stage = new Stage(canvas, () => lookFor(theme.painted));
    const stop = arsenal.cues.listen((cue) => stage.play(cue));
    return () => {
      stop();
      stage.close();
    };
  });
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
  canvas {
    position: fixed;
    z-index: 5;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
</style>
