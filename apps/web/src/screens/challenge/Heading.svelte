<script lang="ts">
  import Title from '../../components/Title.svelte';

  let { title, detail }: { title: string; detail?: string } = $props();
</script>

<div><Title {title} {detail} small /></div>

<style>
  div {
    max-width: calc(540 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) div {
    max-width: none;
  }

  :global([data-layout~='turned']) div {
    max-width: calc(290 * var(--u));
  }
</style>
