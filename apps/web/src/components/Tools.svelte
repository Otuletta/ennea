<script lang="ts">
  import type { Snippet } from 'svelte';

  import { text } from '../text';

  let { children }: { children: Snippet } = $props();
</script>

<div class="tools" role="toolbar" aria-label={text.tools}>{@render children()}</div>

<style>
  .tools {
    display: flex;
    gap: calc(8 * var(--u));
    margin-bottom: calc(26 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .tools {
    gap: calc(6 * var(--u));
    margin-bottom: calc(10 * var(--u));
  }

  :global([data-layout~='turned']) .tools {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: calc(6 * var(--u));
    margin-bottom: calc(8 * var(--u));
  }
</style>
