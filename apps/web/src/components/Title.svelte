<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    detail?: string;
    small?: boolean;
    isAlert?: boolean;
    children?: Snippet;
  }

  let { title, detail, small = false, isAlert = false, children }: Props = $props();

  const longest = $derived(Math.max(...title.split(' ').map((word) => word.length)));
</script>

<div class={['title', { small }]} style:--letters={longest}>
  <h1>{title}</h1>
  {#if detail}<p role={isAlert ? 'alert' : undefined}>{detail}</p>{/if}
  {@render children?.()}
</div>

<style>
  .title {
    --largest: 104;
    --room: 1000;
  }

  .small {
    --largest: 92;
  }

  h1 {
    max-width: calc(600 * var(--u));
    margin: 0 0 0 calc(-4 * var(--u));
    font-size: calc(min(var(--largest), var(--room) / var(--letters)) * var(--u));
    line-height: 1.04;
    letter-spacing: -0.028em;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }

  p {
    max-width: calc(440 * var(--u));
    margin: calc(16 * var(--u)) 0 0;
    font-size: max(14px, calc(25 * var(--u)));
    line-height: 1.35;
    text-wrap: pretty;
    overflow-wrap: anywhere;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .title {
      --largest: 46;
      --room: 720;
    }

    h1 {
      max-width: none;
      margin-left: calc(-1 * var(--u));
    }

    p {
      max-width: none;
      margin-top: calc(4 * var(--u));
      font-size: max(14px, calc(18 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .title {
      --largest: 44;
      --room: 640;
    }

    h1 {
      max-width: calc(330 * var(--u));
      margin-left: calc(-1 * var(--u));
    }

    p {
      max-width: calc(300 * var(--u));
      margin-top: calc(5 * var(--u));
      font-size: max(13px, calc(16 * var(--u)));
    }
  }
</style>
