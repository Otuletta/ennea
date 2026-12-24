<script lang="ts">
  import type { Level } from '@sudoku/model';

  import { LEVELS, LEVEL_DETAILS, text } from '../text/es';
  import Choices from './Choices.svelte';

  const ITEMS = Object.entries(LEVELS).map(([id, title]) => ({ id: id as Level, title }));

  let { first, onpick }: { first: Level; onpick: (level: Level) => void } = $props();
</script>

<Choices
  items={ITEMS}
  label={text.levels}
  first={ITEMS.findIndex(({ id }) => id === first)}
  onpick={({ id }) => onpick(id)}
>
  {#snippet detail({ id })}{LEVEL_DETAILS[id]}{/snippet}
</Choices>
