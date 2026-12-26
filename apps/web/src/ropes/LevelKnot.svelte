<script lang="ts">
  import type { Level } from '@sudoku/model';

  import { LEVELS } from '../text';
  import Rope from './Rope.svelte';
  import { SHIFTS } from './shifts';

  type Knot = Level | 'challenge';

  const ORDER = Object.keys(LEVELS) as Level[];
  const placeOf = (item: Knot) => ORDER.findIndex((level) => level === item);

  let { level, alone = false }: { level: Knot; alone?: boolean } = $props();

  const chosen = $derived(placeOf(level));
  const near: Knot[] = $derived(
    alone || level === 'challenge'
      ? [level]
      : ORDER.filter((_, index) => stepsTo(index) <= 1 || stepsTo(index) === 5),
  );

  const stepsTo = (index: number) => Math.abs(index - chosen);

  function poseOf(item: Knot): string {
    const away = placeOf(item) - chosen;
    const tilt = away === 0 ? '' : ` translateY(-7%) rotate(${Math.sign(away) * 2}deg)`;
    return `translateX(${SHIFTS[item === 'challenge' ? 'medium' : item]}%)${tilt}`;
  }
</script>

<div class="knot" aria-hidden="true">
  {#each near as item (item)}
    <Rope
      name={item === 'challenge' ? item : `knot-${item}`}
      class={{ shown: item === level }}
      style="transform: {poseOf(item)}"
    />
  {/each}
</div>

<style>
  .knot {
    --un: calc(113 * var(--u));

    position: absolute;
    top: calc(50cqh + 76 * var(--u) - 8.604 * var(--un));
    left: calc(50cqw + 250 * var(--u) - 4.3 * var(--un));
    width: calc(8.6 * var(--un));
    height: calc(12.9 * var(--un));
  }

  .knot > :global(img) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    transform-origin: 20% 0;
    transition:
      opacity 0.45s ease,
      transform 0.7s var(--glide);
  }

  .knot > :global(.shown) {
    opacity: 1;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .knot {
    --un: calc(50 * var(--u));

    top: min(0px, calc(100cqh - (440 + var(--lift, 0)) * var(--u) - 8.604 * var(--un)));
    left: calc(50cqw - 4.3 * var(--un));
    transform: scaleX(-1);
  }

  :global([data-layout='tall']) .knot {
    --un: calc(60 * var(--u));
  }

  :global([data-layout~='turned']) .knot {
    --un: calc(43 * var(--u));

    top: calc(50cqh + 31 * var(--u) - 8.604 * var(--un));
    left: calc(50cqw + 158 * var(--u) - 4.3 * var(--un));
  }
</style>
