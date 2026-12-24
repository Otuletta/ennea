<script lang="ts">
  import { fade } from 'svelte/transition';

  import { text } from '../../text/es';

  let { milliseconds, thawed }: { milliseconds: number; thawed: number } = $props();

  const seconds = $derived(Math.ceil(milliseconds / 1000));
</script>

{#if milliseconds > 0}
  <div class="thaw" role="status" transition:fade={{ duration: 200 }}>
    <div class="ice" style:scale="{1 - thawed} 1"></div>
    <span>{text.frozen} {text.seconds(seconds)}</span>
  </div>
{/if}

<style>
  .thaw {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    overflow: clip;
    border-radius: inherit;
    background: var(--sheet);
  }

  .ice {
    position: absolute;
    inset: 0;
    transform-origin: left;
    background: linear-gradient(90deg, transparent, var(--frost));
    transition: scale 0.12s linear;
  }

  span {
    position: relative;
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--ink);
  }
</style>
