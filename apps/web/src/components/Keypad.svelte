<script lang="ts" module>
  export interface Key {
    digit: number;
    label: string;
    size: number;
    isComplete?: boolean;
  }

  export const FULL_KEY = 0.84;
</script>

<script lang="ts">
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  import { text } from '../text/es';
  import DigitFace from './DigitFace.svelte';
  import { dissolve, land } from './transitions';

  const COLUMNS = 3;
  const FAINTEST = 0.3;
  const TICK = 22;
  const MOVEMENT = { stiffness: 0.18, damping: 0.68 };

  interface Props {
    keys: Key[];
    lit?: number | null;
    resting?: boolean;
    shown?: number;
    onpress: (digit: number) => void;
  }

  let { keys, lit = null, resting = false, shown = keys.length, onpress }: Props = $props();

  const place = new Spring({ x: 1, y: 1 }, MOVEMENT);
  const radius = new Spring(0, MOVEMENT);
  const lens = $derived(
    `circle(calc(${Math.max(0, radius.current)} * var(--key)) at ` +
      `calc(${place.current.x + 0.5} * var(--key)) calc(${place.current.y + 0.5} * var(--key)))`,
  );

  $effect(() => {
    const instant = prefersReducedMotion.current;
    const index = keys.findIndex(({ digit }) => digit === lit);
    radius.set(index < 0 ? 0 : keys[index]!.size / 2, { instant });
    if (index >= 0) {
      place.set({ x: index % COLUMNS, y: Math.floor(index / COLUMNS) }, { instant });
    }
  });
</script>

<div
  class="keypad"
  role="group"
  aria-label={text.digits}
  style:opacity={resting ? FAINTEST : undefined}
  in:land
  out:dissolve
>
  {#each keys as { digit, label, size, isComplete = false }, index (digit)}
    <button
      class={{ complete: isComplete, blank: index >= shown, back: shown < keys.length }}
      disabled={resting || shown < keys.length}
      aria-label={label}
      style:--size={size}
      onclick={() => onpress(digit)}
    >
      <i><DigitFace {digit} {isComplete} tick={TICK} /></i>
    </button>
  {/each}
  <div class="lens" aria-hidden="true" style:clip-path={lens}>
    {#each keys as { digit, isComplete = false } (digit)}
      <span><DigitFace {digit} {isComplete} tick={TICK} /></span>
    {/each}
  </div>
</div>

<style>
  .keypad,
  .lens {
    display: grid;
    grid-template: repeat(3, var(--key)) / repeat(3, var(--key));
    font-size: calc(0.42 * var(--key));
    font-weight: 350;
    line-height: 1;
  }

  .keypad {
    position: relative;
    place-self: center end;
    transition: opacity 0.3s ease;
  }

  button,
  span,
  i {
    display: grid;
    place-items: center;
  }

  i {
    width: calc(var(--size) * var(--key));
    height: calc(var(--size) * var(--key));
    border-radius: 50%;
    background: var(--key-ground);
    font-style: normal;
    transition:
      width 0.4s var(--bounce),
      height 0.4s var(--bounce),
      background 0.3s ease,
      color 0.3s ease,
      scale 0.2s ease;
  }

  button:enabled:active i {
    scale: 0.92;
  }

  .complete i {
    background: none;
  }

  .blank i {
    color: transparent;
  }

  .back:not(.blank) i {
    background: var(--lens);
    color: var(--lens-ink);
  }

  .lens {
    --mine: var(--lens-ink);

    position: absolute;
    inset: 0;
    background: var(--lens);
    color: var(--lens-ink);
    font-weight: 550;
    pointer-events: none;
  }
</style>
