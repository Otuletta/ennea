<script lang="ts">
  import { pathOf } from '../navigation/router.svelte';
  import { text } from '../text';
</script>

<a href={pathOf({ screen: 'privacy' })} target="_blank">{text.privacy}</a>

<style>
  a {
    display: inline-block;
    padding: max(9px, calc(10 * var(--u))) 0;
    color: var(--soft);
    font-size: max(13px, calc(20 * var(--u)));
    text-decoration-color: var(--rule);
    text-underline-offset: 0.3em;
    transition: color 0.2s ease;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) a {
    font-size: max(13px, calc(16 * var(--u)));
  }

  @media (hover: hover) {
    a:hover {
      color: var(--ink);
    }
  }
</style>
