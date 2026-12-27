<script lang="ts">
  import type { Snippet } from 'svelte';

  import { rise } from './transitions';

  interface Props {
    title: string;
    body?: string;
    delay?: number;
    fills?: boolean;
    content?: Snippet;
    children?: Snippet;
  }

  const LONG = 120;

  let { title, body, delay = 0, fills = false, content, children }: Props = $props();
</script>

<div
  class={['message', { long: body && body.length > LONG, fills }]}
  role="status"
  in:rise={{ delay }}
>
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
    gap: calc(20 * var(--u));
  }

  h2,
  p {
    margin: 0;
  }

  h2 {
    font-size: max(18px, calc(32 * var(--u)));
    line-height: 1.1;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  p {
    margin-top: calc(12 * var(--u));
    font-size: max(14px, calc(21 * var(--u)));
    line-height: 1.4;
    text-wrap: pretty;
  }

  .answers {
    display: flex;
    gap: calc(10 * var(--u));
  }

  .answers > :global(button) {
    flex: 1 1 auto;
    min-width: 0;
    height: max(46px, calc(60 * var(--u)));
    padding: 0 calc(16 * var(--u));
    font-size: max(14px, calc(21 * var(--u)));
  }

  .answers > :global(.main) {
    flex-grow: 1.6;
  }

  .answers > :global(.main:hover:not(:active)) {
    scale: 1;
  }

  .fills .answers > :global(.main) {
    order: 1;
  }

  :global([data-layout='wide']) .fills {
    height: 100%;

    & .answers {
      flex-direction: column;
    }

    & .answers > :global(button) {
      flex: none;
      height: calc(72 * var(--u));
    }

    & .answers > :global(.main) {
      height: calc(84 * var(--u));
      font-size: calc(26 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .message {
      gap: calc(14 * var(--u));
      min-height: calc(164 * var(--u));
    }

    h2 {
      font-size: calc(26 * var(--u));
    }

    p {
      margin-top: calc(6 * var(--u));
      font-size: max(14px, calc(17.5 * var(--u)));
      line-height: 1.38;
    }

    .long {
      gap: calc(6 * var(--u));
    }

    .long h2 {
      font-size: calc(24 * var(--u));
    }

    .long p {
      margin-top: calc(2 * var(--u));
      font-size: max(13px, calc(15.5 * var(--u)));
      line-height: 1.28;
    }

    .long .answers > :global(button) {
      height: max(44px, calc(60 * var(--u)));
    }

    .answers {
      gap: calc(10 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    .message {
      gap: calc(10 * var(--u));
      min-height: 100%;
    }

    h2 {
      font-size: max(17px, calc(23 * var(--u)));
    }

    p {
      margin-top: calc(6 * var(--u));
      font-size: max(12.5px, calc(15 * var(--u)));
      line-height: 1.35;
    }

    .long p {
      margin-top: calc(3 * var(--u));
      font-size: max(12px, calc(13.5 * var(--u)));
      line-height: 1.28;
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
