<script lang="ts">
  import type { Snippet } from 'svelte';

  let { bad = false, children }: { bad?: boolean; children: Snippet } = $props();
</script>

<div class={{ bad }}>{@render children()}</div>

<style>
  div {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(13px, calc(21 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    color: var(--soft);
  }

  .bad {
    color: var(--wrong);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) div {
    font-size: max(13px, calc(16 * var(--u)));
  }
</style>
