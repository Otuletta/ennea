<script lang="ts">
  let { title, body = '' }: { title?: string; body?: string } = $props();
</script>

<div role="status">
  {#if title}<h2>{title}</h2>{/if}
  <p>{body}</p>
</div>

<style>
  h2,
  p {
    margin: 0;
  }

  h2 {
    font-size: max(17px, calc(21 * var(--u)));
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.015em;
  }

  p {
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) p {
    font-size: max(13.5px, calc(16.5 * var(--u)));
    line-height: 1.3;
  }

  :global([data-layout~='turned']) p {
    font-size: max(12.5px, calc(14.5 * var(--u)));
  }
</style>
