<script lang="ts">
  import Page from './Page.svelte';

  const PATIENCE = 500;

  let { title }: { title: string } = $props();

  let isSlow = $state(false);

  $effect(() => {
    const timer = setTimeout(() => (isSlow = true), PATIENCE);
    return () => clearTimeout(timer);
  });
</script>

<div role="status" class={{ slow: isSlow }}>
  <Page title={isSlow ? title : ''} />
</div>

<style>
  div {
    opacity: 0;
    transition: opacity 0.4s ease;
  }

  .slow {
    opacity: 1;
  }
</style>
