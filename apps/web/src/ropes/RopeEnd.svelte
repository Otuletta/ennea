<script lang="ts">
  import { theme } from '../theme/theme.svelte';
  import { keepShown, ropeImage } from './images';

  const COLUMN = 1 / 0.14;

  let { color, width, height }: { color: number; width: number; height: number } = $props();

  const column = $derived(width * COLUMN);

  $effect(() => keepShown('loose'));

  const length = (value: number) => `calc(${value.toFixed(2)} * var(--u))`;
</script>

<span
  aria-hidden="true"
  style:width={length(width)}
  style:height={length(height)}
  style:background-image="url({ropeImage('loose', theme.painted)})"
  style:background-size="{length(column * 16)}
  {length(column * 6)}"
  style:background-position="{length(-color * column - (column - width) / 2)}
  {length(-column * 2)}"
></span>

<style>
  span {
    display: block;
    flex: none;
    border-radius: 999px;
    background-repeat: no-repeat;
  }
</style>
