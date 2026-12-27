<script lang="ts">
  import { columnOf, distance, middleOf, rowOf } from '../play/cells';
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
        style:left="{(middleOf(columnOf(cell)) / 9) * 100}%"
        style:top="{(middleOf(rowOf(cell)) / 9) * 100}%"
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
    width: calc(0.974 * var(--b));
    height: calc(0.974 * var(--b));
    border-radius: calc(0.16 * var(--b));
    background: var(--accent);
    opacity: 0;
    translate: -50% -50%;
    animation: pass ease-out;
  }

  @keyframes pass {
    30% {
      opacity: 0.42;
    }
  }
</style>
