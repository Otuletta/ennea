<script lang="ts">
  import type { Snippet } from 'svelte';

  import { rise } from './transitions';

  interface Props {
    title: string;
    body?: string;
    delay?: number;
    children?: Snippet;
  }

  let { title, body, delay = 0, children }: Props = $props();
</script>

<div in:rise={{ delay }}>
  <h2>{title}</h2>
  {#if body}<p>{body}</p>{/if}
  {#if children}<div class="actions">{@render children()}</div>{/if}
</div>

<style>
  h2 {
    margin: 0 0 calc(8 * var(--u));
    font-size: max(18px, calc(28 * var(--u)));
    font-weight: 500;
    line-height: 1.15;
    letter-spacing: -0.01em;
    color: var(--ink);
    text-wrap: balance;
  }

  p {
    margin: 0;
    text-wrap: pretty;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: calc(10 * var(--u));
    margin-top: calc(20 * var(--u));
  }
</style>
