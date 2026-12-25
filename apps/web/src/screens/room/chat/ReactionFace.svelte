<script lang="ts">
  import type { Reaction } from '@sudoku/model';

  import { REACTIONS } from '../../../text/es';

  let { reaction }: { reaction: Reaction } = $props();

  const { face, name } = $derived(REACTIONS[reaction]);
</script>

<span role="img" aria-label={name}>{face}</span>

<style>
  span {
    font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
    line-height: 1.15;
  }
</style>
