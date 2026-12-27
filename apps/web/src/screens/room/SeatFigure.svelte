<script lang="ts">
  import { FIGURE_SIZE, seatNumber } from './seat-number';

  interface Props {
    number: number;
    isLying?: boolean;
    isFree?: boolean;
  }

  let { number, isLying = false, isFree = false }: Props = $props();

  const figure = $derived(seatNumber(number));
  const lift = $derived((isLying ? figure.width : figure.height) / -2);
  const reach = $derived((isLying ? figure.height : figure.width) / 2);
</script>

<svg class={{ free: isFree }} viewBox="-39 -72 78 82" aria-hidden="true">
  {#if !isFree}<ellipse cy="3" rx={reach} ry="3.6" />{/if}
  <g style:transform="translateY({lift}px) rotate({isLying ? 90 : 0}deg) scale({figure.scale})">
    {#each figure.glyphs as { digit, x }, index (index)}
      <text {x} y={figure.baseline} font-size={FIGURE_SIZE}>{digit}</text>
    {/each}
  </g>
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
    fill: var(--color, var(--soft));
    font-family: var(--figures);
  }

  g {
    transition: transform 0.8s var(--settle);
  }

  ellipse {
    fill: var(--stand);
    filter: blur(2px);
    transition: rx 0.6s ease;
  }

  .free {
    fill: none;
    stroke: var(--soft);
    stroke-width: 1.2px;
    stroke-dasharray: 3 2.6;
  }
</style>
