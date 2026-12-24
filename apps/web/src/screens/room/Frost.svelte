<script lang="ts">
  const FULL_AT = 1_200;

  let { milliseconds }: { milliseconds: number } = $props();

  const amount = $derived(Math.min(1, milliseconds / FULL_AT));
</script>

<div class="frost" aria-hidden="true" style:opacity={amount}></div>

<style>
  .frost {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: radial-gradient(circle, transparent 38%, var(--frost) 100%);
    backdrop-filter: blur(calc(7 * var(--u)));
    mask-image: radial-gradient(circle, transparent 42%, black 88%);
    pointer-events: none;
    transition: opacity 0.35s ease;
  }
</style>
