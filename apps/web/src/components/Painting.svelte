<script lang="ts">
  import { untrack } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';

  import { lookFor, type Look } from '../effects/look';
  import type { Brush } from '../effects/strokes';
  import { theme } from '../theme/theme.svelte';

  const SHARPEST = 2;

  interface Props {
    width: number;
    height?: number;
    pace?: number;
    lasts?: number;
    still?: number;
    sharpness?: number;
    leaves?: number;
    draw: (brush: Brush, look: Look, seconds: number, left: number) => void;
  }

  let {
    width,
    height = width,
    pace = 60,
    lasts = Infinity,
    still = 1,
    sharpness = SHARPEST,
    leaves = 0,
    draw,
  }: Props = $props();

  let canvas: HTMLCanvasElement;
  let frame = 0;
  let begun = 0;
  let drawn = 0;
  let left = 0;
  let painter = untrack(() => draw);

  const isStill = () => prefersReducedMotion.current;

  function paint(seconds: number) {
    const brush = canvas.getContext('2d');
    if (!brush || canvas.width === 0) return;
    brush.setTransform(1, 0, 0, 1, 0, 0);
    brush.clearRect(0, 0, canvas.width, canvas.height);
    brush.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    painter(brush, lookFor(theme.painted), seconds, left);
  }

  function advance(now: number) {
    begun ||= now;
    const seconds = (now - begun) / 1000;
    if (now - drawn >= 1000 / pace - 4) {
      drawn = now;
      paint(Math.min(seconds, lasts));
    }
    frame = seconds < lasts || left > 0 ? requestAnimationFrame(advance) : 0;
  }

  function wake() {
    if (isStill()) paint(still);
    else if (frame === 0) frame = requestAnimationFrame(advance);
  }

  function fit(node: HTMLCanvasElement) {
    const watcher = new ResizeObserver(([entry]) => {
      const scale = Math.min(sharpness, devicePixelRatio);
      const { width: wide, height: tall } = entry!.contentRect;
      node.width = Math.round(wide * scale);
      node.height = Math.round(tall * scale);
      wake();
    });
    watcher.observe(node);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
    };
  }

  $effect(() => {
    painter = draw;
    void theme.painted;
    void prefersReducedMotion.current;
    untrack(wake);
  });

  function leave(_: Element) {
    return {
      duration: isStill() ? 0 : leaves,
      tick(t: number) {
        left = 1 - t;
        if (left > 0) wake();
      },
    };
  }
</script>

<canvas bind:this={canvas} aria-hidden="true" {@attach fit} out:leave></canvas>

<style>
  canvas {
    display: block;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
</style>
