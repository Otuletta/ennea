<script lang="ts">
  import type { Level } from '@sudoku/model';

  import { LEVELS, LEVEL_DETAILS, text } from '../text';
  import Choices from './Choices.svelte';

  let { first, onpick }: { first: Level; onpick: (level: Level) => void } = $props();

  const items = $derived(Object.entries(LEVELS).map(([id, title]) => ({ id: id as Level, title })));
</script>

<Choices
  {items}
  label={text.levels}
  first={items.findIndex(({ id }) => id === first)}
  onpick={({ id }) => onpick(id)}
>
  {#snippet detail({ id })}{LEVEL_DETAILS[id]}{/snippet}
</Choices>
