<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';

  import Painting from '../../../components/Painting.svelte';
  import { pour } from '../../../effects/glass';
  import type { Look } from '../../../effects/look';
  import { easeOut, smooth } from '../../../effects/motion';
  import { CELL, type Brush } from '../../../effects/strokes';
  import { CRACKS_AT, chainedBlock, crackedIce, hangingBulb } from '../../../effects/things';
  import { blockOf, columnOf, middleOf, rowOf } from '../../../play/cells';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import type { Match } from '../../../room/match.svelte';

  const BLOCK = CELL * 3;
  const SNAPS_LEFT = [19_400, 13_500, 7_500];
  const FLICKERS = [0, 0.3, 0.42, 0.7, 0.78, 0.9];
  const FADING = 2.4;
  const TUG = [0, 5, -4, 2, 0];

  let { match, arsenal }: { match: Match; arsenal: Arsenal } = $props();

  let chains = $state<HTMLElement>();

  const { selected } = $derived(match);
  const isInFog = $derived(blockOf(selected) === arsenal.foggedBlock);
  const snaps = $derived(SNAPS_LEFT.filter((left) => arsenal.untilRelief < left).length);
  const ice = $derived(iceWith(snaps === 0 ? 0 : CRACKS_AT[snaps - 1]!));

  $effect(() => {
    if (match.refusals === 0 || prefersReducedMotion.current) return;
    const frames = TUG.map((step) => ({ transform: `translateX(${step}%)` }));
    chains?.animate(frames, { duration: 340, easing: 'ease-out' });
  });

  function fog(brush: Brush, { isDark }: Look, seconds: number, left: number) {
    const amount = easeOut(seconds / 1.7) * (1 - smooth(0, 1, left));
    const box = { x: 0, y: 0, width: BLOCK, height: BLOCK };
    if (pour(brush, 'fog', box, { amount, seconds: seconds * 1.2 + 2, isDark, detail: 0.7 }))
      return;
    brush.globalAlpha = Math.min(1, amount * 2);
    brush.fillStyle = isDark ? '#5a6878' : '#d5dee8';
    brush.fillRect(0, 0, BLOCK, BLOCK);
  }

  const lock = (brush: Brush, look: Look, seconds: number, left: number) =>
    chainedBlock(brush, look, seconds, left);

  function bulb(brush: Brush, look: Look, seconds: number) {
    const isOn = seconds < 0.9 && FLICKERS.filter((at) => at <= seconds).length % 2 === 1;
    const height = -40 - 260 * smooth(1.5, FADING, seconds);
    hangingBulb(brush, look, BLOCK / 2, height, Math.sin(seconds * 2.6) * -0.06, isOn);
  }

  function iceWith(progress: number) {
    const box = { x: 0, y: 0, width: BLOCK, height: BLOCK };
    return (brush: Brush, look: Look, seconds: number, left: number) =>
      crackedIce(brush, look, box, smooth(0, 0.7, seconds) * (1 - left), progress);
  }
</script>

{#if arsenal.foggedBlock !== null}
  <div
    class="block"
    style:--x={arsenal.foggedBlock % 3}
    style:--y={Math.floor(arsenal.foggedBlock / 3)}
  >
    <Painting width={BLOCK} pace={30} still={3} sharpness={1.25} leaves={1_300} draw={fog} />
  </div>
  {#if isInFog}
    <div
      class="torch"
      aria-hidden="true"
      style:--x={middleOf(columnOf(selected))}
      style:--y={middleOf(rowOf(selected))}
    ></div>
  {/if}
{/if}

{#if arsenal.lockedBlock !== null}
  <div
    class="block"
    style:--x={arsenal.lockedBlock % 3}
    style:--y={Math.floor(arsenal.lockedBlock / 3)}
    bind:this={chains}
  >
    <Painting width={BLOCK} lasts={1.8} still={1.8} leaves={1_000} draw={lock} />
  </div>
{/if}

{#if arsenal.isDark}
  <div class="lamp">
    <Painting width={BLOCK} lasts={FADING} still={FADING} draw={bulb} />
  </div>
{/if}

{#if arsenal.trouble?.type === 'thinIce'}
  <div class="whole">
    <Painting width={BLOCK} lasts={0.8} still={0.8} sharpness={1.5} leaves={700} draw={ice} />
  </div>
{/if}

<style>
  .block,
  .whole {
    position: absolute;
    overflow: hidden;
    border-radius: calc(0.22 * var(--b));
    pointer-events: none;
  }

  .block {
    top: calc(var(--y) * 33.766%);
    left: calc(var(--x) * 33.766%);
    width: 32.468%;
    height: 32.468%;
  }

  .lamp {
    position: absolute;
    top: 0;
    left: calc(50% - 1.8 * var(--b));
    width: calc(3.6 * var(--b));
    height: calc(3.6 * var(--b));
    pointer-events: none;
  }

  .whole {
    inset: 0;
  }

  .torch {
    position: absolute;
    top: calc((var(--y) - 0.487) * var(--b));
    left: calc((var(--x) - 0.487) * var(--b));
    width: calc(0.974 * var(--b));
    height: calc(0.974 * var(--b));
    border-radius: calc(0.16 * var(--b));
    background: color-mix(in srgb, var(--chosen) 60%, transparent);
    box-shadow: inset 0 0 0 max(2px, calc(0.05 * var(--b))) var(--chosen);
    pointer-events: none;
  }
</style>
