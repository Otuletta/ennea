<script lang="ts">
  import { theme } from '../theme/theme.svelte';
  import { keepShown, ropeImage } from './images';

  const ROWS = 8;

  let { color }: { color: number } = $props();

  $effect(() => keepShown('tug'));
</script>

<div
  class="strip"
  aria-hidden="true"
  style:background-image="url({ropeImage('tug', theme.painted)})"
  style:background-position="0 {((color % ROWS) * 100) / (ROWS - 1)}%"
></div>

<style>
  .strip {
    width: max(calc(560 * var(--u)), 40vw);
    aspect-ratio: 1400 / 120;
    background-repeat: no-repeat;
    background-size: 100% 800%;
  }
</style>
