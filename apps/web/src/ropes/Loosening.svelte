<script lang="ts">
  import { untrack } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';

  import { theme } from '../theme/theme.svelte';
  import { keepShown, ropeImage, type RopeName } from './images';

  const FRAMES = 36;
  const COLUMNS = 6;
  const FRAME_TIME = 90;
  const LONGEST_RUN = 14;

  interface Props {
    name: RopeName;
    loose: number;
    label?: string;
    faded?: boolean;
  }

  let { name, loose, label, faded = false }: Props = $props();

  const goal = $derived(Math.round(Math.min(1, Math.max(0, loose)) * (FRAMES - 1)));
  let frame = $state(untrack(() => goal));

  const isOdd = $derived(frame % 2 === 1);
  const layers = $derived([
    { at: isOdd ? frame - 1 : frame, isShown: !isOdd },
    { at: isOdd ? frame : Math.max(1, frame - 1), isShown: isOdd },
  ]);

  $effect(() => keepShown(name));

  $effect(() => {
    const gap = goal - frame;
    if (gap === 0) return;
    if (prefersReducedMotion.current) {
      frame = goal;
      return;
    }
    const step = Math.sign(gap) * Math.ceil(Math.abs(gap) / LONGEST_RUN);
    const timer = setTimeout(() => (frame += step), FRAME_TIME);
    return () => clearTimeout(timer);
  });

  function placeOf(frame: number): string {
    const step = 100 / (COLUMNS - 1);
    return `${(frame % COLUMNS) * step}% ${Math.floor(frame / COLUMNS) * step}%`;
  }
</script>

<div
  class={['loosening', { faded }]}
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
  style:--sheet-image="url({ropeImage(name, theme.painted)})"
>
  {#each layers as { at, isShown }, index (index)}
    <i style:background-position={placeOf(at)} style:opacity={isShown ? 1 : 0}></i>
  {/each}
</div>

<style>
  .loosening {
    position: relative;
    aspect-ratio: 604 / 404;
    pointer-events: none;
  }

  .faded {
    mask-image: linear-gradient(to right, transparent, #000 34%);
  }

  i {
    position: absolute;
    inset: 0;
    background: var(--sheet-image) no-repeat;
    background-size: 600% 600%;
    transition: opacity 0.16s linear;
  }
</style>
