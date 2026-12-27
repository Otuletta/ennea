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
    font-size: max(14px, calc(23 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1.35;
    color: var(--soft);
  }

  .bad {
    color: var(--wrong);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) div {
    font-size: max(14px, calc(17 * var(--u)));
  }

  :global([data-layout~='turned']) div {
    font-size: max(13px, calc(15.5 * var(--u)));
  }
</style>
