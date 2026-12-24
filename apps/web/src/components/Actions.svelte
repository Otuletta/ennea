<script lang="ts">
  import type { Snippet } from 'svelte';

  import { land } from './transitions';

  let { delay = 0, children }: { delay?: number; children: Snippet } = $props();
</script>

<div class="actions" in:land|global={{ delay }}>{@render children()}</div>

<style>
  .actions {
    display: flex;
    justify-content: center;
    gap: calc(12 * var(--u));
  }

  :global([data-layout~='phone']) {
    .actions {
      padding: 0 calc(10 * var(--u));
    }

    .actions > :global(button) {
      flex: auto;
      min-width: 0;
    }

    .actions > :global(.main) {
      order: 1;
    }
  }
</style>
