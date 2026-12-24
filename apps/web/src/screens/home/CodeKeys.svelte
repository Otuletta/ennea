<script lang="ts">
  import Keypad, { FULL_KEY } from '../../components/Keypad.svelte';
  import { DIGITS } from '../../play/cells';

  let { onpress }: { onpress: (digit: number) => void } = $props();

  const KEYS = DIGITS.map((digit) => ({ digit, label: String(digit), size: FULL_KEY }));
</script>

<div class="keys"><Keypad keys={KEYS} {onpress} /></div>

<style>
  .keys {
    --key: min(calc(104 * var(--u)), calc((100dvh - 570 * var(--u)) / 3));

    display: grid;
    justify-content: center;
    margin-top: calc(24 * var(--u));
  }

  :global([data-layout~='turned']) .keys {
    --key: calc(60 * var(--u));

    justify-content: end;
  }
</style>
