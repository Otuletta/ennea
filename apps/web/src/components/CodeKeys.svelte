<script lang="ts">
  import { DIGITS } from '../play/cells';
  import { text } from '../text';
  import Icon from './Icon.svelte';
  import Keypad from './Keypad.svelte';

  interface Props {
    onpress: (digit: number) => void;
    onerase: () => void;
  }

  let { onpress, onerase }: Props = $props();

  const KEYS = DIGITS.map((digit) => ({ digit, label: String(digit) }));
</script>

<Keypad keys={KEYS} wide {onpress}>
  {#snippet last()}
    <button aria-label={text.erase} title={text.erase} onclick={onerase}>
      <Icon name="erase" size={32} />
    </button>
  {/snippet}
</Keypad>
