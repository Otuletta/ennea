<script lang="ts">
  import type { Mode } from '@sudoku/model';

  import Choices from '../../components/Choices.svelte';
  import { search } from '../../room/search.svelte';
  import { MODES, MODE_DETAILS, text } from '../../text/es';

  const ITEMS = Object.entries(MODES).map(([id, title]) => ({ id: id as Mode, title }));

  let { onopen }: { onopen: (open: () => Promise<string>) => void } = $props();

  let current = $state(0);
</script>

<Choices
  items={ITEMS}
  label={text.modes}
  bind:current
  onpick={({ id }) => onopen(() => search.start(id))}
>
  {#snippet detail({ id })}{MODE_DETAILS[id]}{/snippet}
</Choices>
