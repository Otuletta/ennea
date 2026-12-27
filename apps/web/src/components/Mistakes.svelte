<script lang="ts">
  import { text } from '../text';
  import Icon from './Icon.svelte';

  let { made, limit }: { made: number; limit: number | null } = $props();
</script>

<div class={['mistakes', { made: made > 0 }]} role="img" aria-label={text.mistakes(made, limit)}>
  <Icon name="mistake" size={30} />
  {made}{#if limit !== null}{' '}/ {limit}{/if}
</div>

<style>
  .mistakes {
    display: flex;
    align-items: center;
    gap: 0.4em;
    color: var(--soft);
    font-size: max(14px, calc(23 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1.3;
    white-space: nowrap;
  }

  .mistakes > :global(svg) {
    width: 1.35em;
    min-width: 0;
  }

  .made > :global(svg) {
    color: var(--wrong);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .mistakes {
    font-size: max(14px, calc(17 * var(--u)));
  }

  :global([data-layout='tall']) .mistakes {
    font-size: calc(20 * var(--u));
  }
</style>
