<script lang="ts">
  import { untrack } from 'svelte';
  import { fade } from 'svelte/transition';

  import Painting from '../../../components/Painting.svelte';
  import type { Look } from '../../../effects/look';
  import { clamp, mix, smooth } from '../../../effects/motion';
  import { CELL, twinkles, type Brush } from '../../../effects/strokes';
  import { goldenCell, lampBeam, litBomb } from '../../../effects/things';
  import { columnOf, middleOf, rowOf } from '../../../play/cells';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { powersText as text } from '../../../text';

  const FUSE = 20;
  const BOARD = CELL * 9;
  const LAMP = { x: 170, y: 140 };
  const SEARCH = 3.4;

  let { arsenal }: { arsenal: Arsenal } = $props();

  const pointOf = (cell: number) => ({ x: middleOf(columnOf(cell)), y: middleOf(rowOf(cell)) });

  const seconds = $derived(Math.ceil(arsenal.untilRelief / 1000));
  const spot = $derived(arsenal.spotlight === null ? null : pointOf(arsenal.spotlight));
  const search = $derived(spot && searchFor(spot));

  function bomb(brush: Brush, look: Look, now: number, left: number) {
    const count = untrack(() => seconds);
    brush.globalAlpha = 1 - left;
    const urgency = clamp(1 - count / FUSE);
    litBomb(brush, look, CELL * 1.5, CELL * 1.5, { seconds: now, urgency, count });
  }

  function gold(brush: Brush, { isDark }: Look, now: number, left: number) {
    const amount = smooth(0.1, 0.7, now) * (1 - left);
    const sheen = ((now / 3.6) % 1) * 4 - 0.4;
    goldenCell(brush, CELL * 0.75, CELL * 0.75, CELL * 0.974, { amount, sheen, isDark });
    twinkles(brush, CELL * 0.75, CELL * 0.75, now, { count: 5, alpha: amount });
  }

  function searchFor({ x, y }: { x: number; y: number }) {
    const to = { x: x * CELL, y: y * CELL };
    const [wrongX, wrongY] = [BOARD - to.x * 0.8, to.y > BOARD / 2 ? BOARD * 0.3 : BOARD * 0.7];
    return (brush: Brush, look: Look, now: number, left: number) => {
      const found = smooth(0.7, 1.7, now);
      const amount = smooth(0.1, 0.45, now) * (1 - smooth(2.7, SEARCH, now)) * (1 - left);
      const aim = { x: mix(wrongX, to.x, found), y: mix(wrongY, to.y, found) };
      if (amount > 0) lampBeam(brush, look, BOARD, LAMP, aim, { amount, seconds: now, size: 1.7 });
    };
  }
</script>

{#if arsenal.golden !== null}
  {#key arsenal.golden}
    {const { x, y } = $derived(pointOf(arsenal.golden!))}
    <div class="mark golden" style:--x={x} style:--y={y}>
      <Painting width={CELL * 1.5} pace={30} still={1.6} leaves={260} draw={gold} />
    </div>
  {/key}
{/if}

{#if spot && search}
  <div
    class="spot"
    aria-hidden="true"
    style:--x={spot.x}
    style:--y={spot.y}
    transition:fade={{ duration: 500, delay: 200 }}
  ></div>
  <div class="search">
    <Painting width={BOARD} lasts={SEARCH} still={SEARCH} sharpness={1.5} draw={search} />
  </div>
{/if}

{#if arsenal.bomb !== null}
  {const { x, y } = $derived(pointOf(arsenal.bomb!))}
  <div
    class="mark bomb"
    role="timer"
    aria-label={text.ticking(seconds)}
    style:--x={x}
    style:--y={y}
  >
    <Painting width={CELL * 3} still={2} leaves={200} draw={bomb} />
  </div>
{/if}

<style>
  .mark,
  .spot {
    --half: 0.487;

    position: absolute;
    top: calc((var(--y) - var(--half)) * var(--b));
    left: calc((var(--x) - var(--half)) * var(--b));
    width: calc(2 * var(--half) * var(--b));
    height: calc(2 * var(--half) * var(--b));
    pointer-events: none;
  }

  .golden {
    --half: 0.75;
  }

  .bomb {
    --half: 1.5;
  }

  .spot {
    border: max(2px, calc(0.05 * var(--b))) solid var(--accent);
    border-radius: calc(0.16 * var(--b));
  }

  .search {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: calc(0.22 * var(--b));
    pointer-events: none;
  }
</style>
