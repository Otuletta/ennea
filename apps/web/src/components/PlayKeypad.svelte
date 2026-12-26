<script lang="ts">
  import type { Snippet } from 'svelte';

  import { DIGITS } from '../play/cells';
  import type { Play } from '../play/play.svelte';
  import { text } from '../text';
  import Keypad from './Keypad.svelte';

  let { play, thawed = 1, last }: { play: Play; thawed?: number; last?: Snippet } = $props();

  const isThawing = $derived(thawed < 1);
  const keys = $derived(
    DIGITS.map((digit) => ({
      digit,
      label: play.isDark ? String(digit) : text.digit(digit, 9 - play.placed.get(digit)!),
      isComplete: !isThawing && play.shownComplete.has(digit),
    })),
  );
</script>

<Keypad
  {keys}
  {last}
  lit={isThawing ? null : play.digit}
  noting={play.noting}
  resting={play.phase !== 'playing'}
  shown={Math.floor(thawed * keys.length)}
  onpress={(digit) => play.enter(digit)}
/>
