<script lang="ts">
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  import { CELLS, DIGITS } from '../game/cells';
  import type { Game } from '../game/game.svelte';
  import { text } from '../text/es';
  import { dissolve, land } from './transitions';

  const FIRST_CHIP = 45;
  const PITCH = 72;

  let { game }: { game: Game } = $props();

  const isPlaying = $derived(game.view.status === 'playing');
  const radius = $derived(game.digit === null ? 0 : game.noting ? 27 : 37);

  const position = new Spring(4, { stiffness: 0.18, damping: 0.68 });
  const size = new Spring(0, { stiffness: 0.18, damping: 0.68 });

  $effect(() => {
    const instant = prefersReducedMotion.current;
    size.set(radius, { instant });
    if (game.digit !== null) position.set(game.digit - 1, { instant });
  });

  function missing(digit: number): number {
    return 9 - CELLS.filter((cell) => game.isSettled(cell) && game.digitAt(cell) === digit).length;
  }
</script>

<div
  class={['dock', { noting: game.noting, resting: !isPlaying }]}
  role="group"
  aria-label={text.digits}
  in:land
  out:dissolve
>
  {#each DIGITS as digit (digit)}
    <button
      class={{ complete: game.completed.has(digit) }}
      disabled={!isPlaying}
      aria-label={text.digit(digit, missing(digit))}
      onclick={() => game.enter(digit)}
    >
      {digit}
    </button>
  {/each}
  <div
    class="lens"
    aria-hidden="true"
    style:clip-path="circle(calc({Math.max(0, size.current)} * var(--u)) at calc({FIRST_CHIP +
      position.current * PITCH} * var(--u)) 50%)"
  >
    {#each DIGITS as digit (digit)}<span>{digit}</span>{/each}
  </div>
</div>

<style>
  .dock {
    position: relative;
    display: flex;
    gap: calc(10 * var(--u));
    padding: calc(8 * var(--u)) calc(14 * var(--u));
    border-radius: calc(48 * var(--u));
    background: var(--slab);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair);
    font-size: calc(27 * var(--u));
    line-height: 1;
    transition:
      opacity 0.3s ease,
      font-size 0.35s var(--bounce);
  }

  .noting {
    font-size: calc(18 * var(--u));
    font-weight: 600;
  }

  .resting {
    opacity: 0.35;
  }

  button,
  span {
    display: grid;
    place-items: center;
    width: calc(62 * var(--u));
    height: calc(62 * var(--u));
    border-radius: 50%;
  }

  button {
    transition:
      background 0.2s ease,
      opacity 0.3s ease;
  }

  button:enabled:hover {
    background: var(--chip);
  }

  .complete {
    opacity: 0.32;
  }

  .lens {
    position: absolute;
    inset: calc(-6 * var(--u)) 0;
    display: flex;
    align-items: center;
    gap: inherit;
    padding: 0 calc(14 * var(--u));
    background: var(--lens);
    color: var(--lens-ink);
    font-size: 1.2em;
    pointer-events: none;
  }
</style>
