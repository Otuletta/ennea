<script lang="ts">
  import type { Snippet } from 'svelte';

  let { time, children }: { time: string; children?: Snippet } = $props();
</script>

<div class="lead tally">
  <strong>{time}</strong>
  {#if children}<p>{@render children()}</p>{/if}
</div>

<style>
  strong {
    display: block;
    margin-left: -0.04em;
    font-size: calc(84 * var(--u));
    font-weight: 300;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    letter-spacing: -0.055em;
  }

  p {
    margin: calc(20 * var(--u)) 0 0;
    color: var(--soft);
    font-size: max(15px, calc(27 * var(--u)));
    line-height: 1.34;

    & :global(:is(span, b)) {
      display: block;
    }

    & :global(b) {
      color: var(--ink);
    }

    & :global(.record) {
      color: var(--streak);
    }
  }

  :global([data-layout~='turned']) {
    .tally {
      display: flex;
      gap: calc(14 * var(--u));
      align-items: center;
    }

    strong {
      font-size: calc(34 * var(--u));
    }

    p {
      margin: 0;
      font-size: max(12.5px, calc(13.5 * var(--u)));
      line-height: 1.25;
    }
  }
</style>
