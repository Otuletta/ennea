<script lang="ts">
  import { pathOf } from '../navigation/router.svelte';
  import { text } from '../text/es';
</script>

<a href={pathOf({ screen: 'privacy' })} target="_blank">{text.privacy}</a>

<style>
  a {
    display: inline-block;
    padding: max(9px, calc(10 * var(--u))) 0;
    color: var(--soft);
    font-size: max(13px, calc(16 * var(--u)));
    text-decoration-color: var(--rule);
    text-underline-offset: 0.3em;
    transition: color 0.2s ease;
  }

  @media (hover: hover) {
    a:hover {
      color: var(--ink);
    }
  }
</style>
