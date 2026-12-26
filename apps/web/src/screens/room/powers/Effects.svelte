<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';

  import { paletteFor } from '../../../effects/palette';
  import { Stage } from '../../../effects/stage';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { theme } from '../../../theme/theme.svelte';

  let { arsenal, isPlaying }: { arsenal: Arsenal; isPlaying: boolean } = $props();

  let canvas: HTMLCanvasElement;
  let stage = $state.raw<Stage | null>(null);

  $effect(() => {
    if (prefersReducedMotion.current) return;
    const opened = new Stage(canvas, () => paletteFor(theme.painted === 'dark'));
    stage = opened;
    const stop = arsenal.cues.listen((cue) => opened.play(cue));
    return () => {
      stop();
      opened.close();
      stage = null;
    };
  });

  const isBurning = $derived(isPlaying && arsenal.trouble?.type === 'burn');
  const hasFever = $derived(isPlaying && arsenal.feverLeft > 0);
  const fuse = $derived(isPlaying ? arsenal.bomb : null);

  $effect(() => stage?.keepBurning(isBurning));
  $effect(() => stage?.keepFever(hasFever));
  $effect(() => stage?.keepFuse(fuse));
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
  canvas {
    position: fixed;
    z-index: 2;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
</style>
