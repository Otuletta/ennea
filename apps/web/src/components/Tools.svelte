<script lang="ts">
  import type { Snippet } from 'svelte';

  import { text } from '../text';

  let { pills = false, children }: { pills?: boolean; children: Snippet } = $props();
</script>

<div class={['tools', { pills }]} role="toolbar" aria-label={text.tools}>{@render children()}</div>

<style>
  .tools {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
  }

  .pills {
    gap: calc(12 * var(--u));
    justify-content: center;
    width: calc(228 * var(--u));
    height: auto;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .tools {
    flex-direction: row;
    gap: calc(4 * var(--u));
    width: 100%;
    height: auto;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .pills {
    gap: calc(8 * var(--u));
  }

  :global([data-layout~='turned']) .tools {
    display: grid;
    flex: none;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: calc(6 * var(--u));
    width: 100%;
    height: auto;
  }

  :global([data-layout~='turned'])
    .tools:has(> :global(:nth-child(5):last-child))
    > :global(:first-child) {
    grid-column: span 2;
  }

  :global([data-layout~='turned']) .pills {
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    grid-template-columns: none;
  }
</style>
