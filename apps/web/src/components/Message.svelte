<script lang="ts">
  import type { Snippet } from 'svelte';

  import { rise } from './transitions';

  interface Props {
    title: string;
    body?: string;
    delay?: number;
    large?: boolean;
    children?: Snippet;
  }

  let { title, body, delay = 0, large = false, children }: Props = $props();
</script>

<div class={['message', { large }]} in:rise={{ delay }}>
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

  :global([data-layout~='phone']) {
    .message {
      padding: 0 calc(15 * var(--u));
      color: var(--soft);
    }

    h2 {
      font-size: calc(32 * var(--u));
      font-weight: 400;
    }

    p {
      font-size: max(14px, calc(20 * var(--u)));
      line-height: 1.4;
    }

    .large h2 {
      font-size: calc(58 * var(--u));
      font-weight: 200;
      line-height: 1;
      letter-spacing: -0.03em;
    }
  }

  :global([data-layout~='turned']) {
    p {
      font-size: max(13px, calc(18 * var(--u)));
      line-height: 1.35;
    }

    .large h2 {
      font-size: calc(48 * var(--u));
    }
  }
</style>
