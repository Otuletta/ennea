<script lang="ts">
  import type { Mode } from '@sudoku/model';

  import { MODES, MODE_DETAILS, text } from '../text';
  import Choices from './Choices.svelte';

  let { first = 'race', onpick }: { first?: Mode; onpick: (mode: Mode) => void } = $props();

  const items = $derived(Object.entries(MODES).map(([id, title]) => ({ id: id as Mode, title })));
</script>

<Choices
  {items}
  label={text.modes}
  first={items.findIndex(({ id }) => id === first)}
  dense
  onpick={({ id }) => onpick(id)}
>
  {#snippet detail({ id })}{MODE_DETAILS[id]}{/snippet}
</Choices>
