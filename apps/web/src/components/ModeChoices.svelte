<script lang="ts">
  import type { Mode } from '@sudoku/model';

  import { MODES, MODE_DETAILS, text } from '../text/es';
  import Choices from './Choices.svelte';

  const ITEMS = Object.entries(MODES).map(([id, title]) => ({ id: id as Mode, title }));

  let { first = 'race', onpick }: { first?: Mode; onpick: (mode: Mode) => void } = $props();
</script>

<Choices
  items={ITEMS}
  label={text.modes}
  first={ITEMS.findIndex(({ id }) => id === first)}
  dense
  onpick={({ id }) => onpick(id)}
>
  {#snippet detail({ id })}{MODE_DETAILS[id]}{/snippet}
</Choices>
