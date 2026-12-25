<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  interface Props extends HTMLButtonAttributes {
    main?: boolean;
    large?: boolean;
    children: Snippet;
  }

  let { main = false, large = false, children, ...rest }: Props = $props();
</script>

<button class={{ main, large }} {...rest}>{@render children()}</button>

<style>
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: calc(10 * var(--u));
    height: max(40px, calc(48 * var(--u)));
    padding: 0 calc(22 * var(--u));
    border-radius: calc(40 * var(--u));
    background: var(--chip);
    color: var(--ink);
    font-size: max(14px, calc(19 * var(--u)));
    font-weight: 550;
    white-space: nowrap;
    transition:
      transform 0.28s var(--bounce),
      background 0.3s ease,
      color 0.3s ease,
      opacity 0.3s ease;
  }

  .large {
    height: var(--pill-height, max(44px, calc(70 * var(--u))));
    padding: 0 calc(38 * var(--u));
    font-size: max(15px, calc(22 * var(--u)));
  }

  .main {
    background: var(--lens);
    color: var(--lens-ink);
  }

  @media (hover: hover) {
    button:enabled:hover {
      transform: scale(1.04);
    }
  }

  button:enabled:active {
    transform: scale(0.97);
  }

  button:disabled {
    background: var(--chip);
    color: var(--soft);
  }

  :global([data-layout~='phone']) .large {
    padding: 0 calc(16 * var(--u));
  }

  :global([data-layout~='turned']) .large {
    padding: 0 calc(10 * var(--u));
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.15;
    white-space: normal;
  }
</style>
