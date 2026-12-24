<script lang="ts">
  import Keypad, { FULL_KEY } from '../../components/Keypad.svelte';
  import { DIGITS } from '../../play/cells';

  interface Props {
    onpress: (digit: number) => void;
    around?: number;
  }

  let { onpress, around = 570 }: Props = $props();

  const KEYS = DIGITS.map((digit) => ({ digit, label: String(digit), size: FULL_KEY }));
</script>

<div class="keys" style:--around={around}><Keypad keys={KEYS} {onpress} /></div>

<style>
  .keys {
    --key: min(calc(104 * var(--u)), calc((100dvh - var(--around) * var(--u)) / 3));

    display: grid;
    justify-content: center;
    margin-top: calc(24 * var(--u));
  }

  :global([data-layout~='turned']) .keys {
    --key: calc(60 * var(--u));

    justify-content: end;
  }
</style>
