<script lang="ts">
  import { theme } from '../theme/theme.svelte';

  let { color = 'var(--ground)' }: { color?: string } = $props();
</script>

{#key theme.settled}<div style:background-color={color}></div>{/key}

<style>
  div {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    height: 6px;
  }
</style>
