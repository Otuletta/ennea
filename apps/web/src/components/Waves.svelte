<script lang="ts">
  import { columnOf, distance, rowOf } from '../play/cells';
  import type { Play, Wave } from '../play/play.svelte';

  const STEP = 55;
  const GRAND_STEP = 70;
  const GLOW = 720;

  let { play }: { play: Play } = $props();

  const delayOf = (wave: Wave, cell: number) =>
    distance(cell, wave.origin) * (wave.grand ? GRAND_STEP : STEP);

  function expire(wave: Wave) {
    return () => {
      const longest = Math.max(...wave.cells.map((cell) => delayOf(wave, cell)));
      const timer = setTimeout(() => play.endWave(wave.id), longest + GLOW);
      return () => clearTimeout(timer);
    };
  }
</script>

{#each play.waves as wave (wave.id)}
  <div class="wave" {@attach expire(wave)}>
    {#each wave.cells as cell (cell)}
      <span
        style:--x={columnOf(cell)}
        style:--y={rowOf(cell)}
        style:animation-delay="{delayOf(wave, cell)}ms"
        style:animation-duration="{GLOW}ms"
      ></span>
    {/each}
  </div>
{/each}

<style>
  .wave {
    position: absolute;
    inset: 0;
  }

  span {
    position: absolute;
    width: calc(100% / 9);
    height: calc(100% / 9);
    transform: translate(calc(var(--x) * 100%), calc(var(--y) * 100%));
    background: radial-gradient(
      circle,
      color-mix(in srgb, var(--ink) 34%, transparent),
      color-mix(in srgb, var(--ink) 10%, transparent) 72%
    );
    opacity: 0;
    animation: pass ease-out;
  }

  @keyframes pass {
    30% {
      opacity: 1;
    }
  }
</style>
