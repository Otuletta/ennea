<script lang="ts">
  import { DIGITS } from '../play/cells';
  import type { Play } from '../play/play.svelte';
  import { text } from '../text/es';
  import Keypad, { FULL_KEY } from './Keypad.svelte';

  const COMPLETE = 0.74;
  const SMALLEST = 0.56;
  const GROWTH = 0.055;
  const MOST_COUNTED = 6;

  let { play, thawed = 1 }: { play: Play; thawed?: number } = $props();

  const isThawing = $derived(thawed < 1);
  const keys = $derived(
    DIGITS.map((digit) => {
      const left = 9 - play.placed.get(digit)!;
      return {
        digit,
        label: text.digit(digit, left),
        size: isThawing ? FULL_KEY : sizeFor(left),
        isComplete: !isThawing && left === 0,
      };
    }),
  );

  function sizeFor(left: number): number {
    return left === 0 ? COMPLETE : SMALLEST + GROWTH * Math.min(left, MOST_COUNTED);
  }
</script>

<Keypad
  {keys}
  lit={isThawing ? null : play.digit}
  resting={play.phase !== 'playing'}
  shown={Math.floor(thawed * keys.length)}
  onpress={(digit) => play.enter(digit)}
/>
