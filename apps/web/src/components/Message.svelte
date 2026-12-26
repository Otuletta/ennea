<script lang="ts">
  import type { Snippet } from 'svelte';

  import { rise } from './transitions';

  interface Props {
    title: string;
    body?: string;
    delay?: number;
    content?: Snippet;
    children?: Snippet;
  }

  let { title, body, delay = 0, content, children }: Props = $props();
</script>

<div class="message" role="status" in:rise={{ delay }}>
  <div>
    <h2>{title}</h2>
    {#if body}<p>{body}</p>{/if}
    {@render content?.()}
  </div>
  {#if children}<div class="answers">{@render children()}</div>{/if}
</div>

<style>
  .message {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: calc(24 * var(--u));
    min-height: calc(384 * var(--u));
  }

  h2,
  p {
    margin: 0;
  }

  h2 {
    font-size: max(20px, calc(42 * var(--u)));
    line-height: 1.1;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  p {
    margin-top: calc(12 * var(--u));
    font-size: max(14px, calc(23 * var(--u)));
    line-height: 1.4;
    text-wrap: pretty;
  }

  .answers {
    display: flex;
    gap: calc(12 * var(--u));
  }

  .answers > :global(button) {
    flex: 1 1 auto;
    min-width: 0;
  }

  .answers > :global(.main) {
    flex-grow: 1.6;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .message {
      gap: calc(18 * var(--u));
      min-height: calc(202 * var(--u));
    }

    h2 {
      font-size: calc(30 * var(--u));
    }

    p {
      margin-top: calc(6 * var(--u));
      font-size: max(14px, calc(17.5 * var(--u)));
      line-height: 1.38;
    }

    .answers {
      gap: calc(10 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    .message {
      gap: calc(10 * var(--u));
      min-height: calc(358 * var(--u));
    }

    h2 {
      font-size: max(17px, calc(23 * var(--u)));
    }

    p {
      margin-top: calc(6 * var(--u));
      font-size: max(12.5px, calc(15 * var(--u)));
      line-height: 1.35;
    }

    .answers {
      flex-direction: column;
      gap: calc(8 * var(--u));
    }

    .answers > :global(button) {
      flex: none;
    }
  }
</style>
