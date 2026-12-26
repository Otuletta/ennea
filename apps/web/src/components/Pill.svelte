<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  interface Props extends HTMLButtonAttributes {
    main?: boolean;
    whole?: boolean;
    slim?: boolean;
    children: Snippet;
  }

  let { main = false, whole = false, slim = false, children, ...rest }: Props = $props();
</script>

<button class={{ main, whole, slim }} {...rest}>{@render children()}</button>

<style>
  button {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    gap: calc(8 * var(--u));
    height: max(46px, calc(72 * var(--u)));
    padding: 0 calc(36 * var(--u));
    border-radius: 999px;
    background: var(--chip);
    color: var(--ink);
    font-size: max(15px, calc(24 * var(--u)));
    line-height: 1.1;
    white-space: nowrap;
    transition:
      scale 0.28s var(--bounce),
      background 0.3s ease,
      color 0.3s ease,
      opacity 0.3s ease;
  }

  .main {
    padding: 0 calc(56 * var(--u));
    background: var(--fill);
    color: var(--on);
  }

  .slim {
    height: max(44px, calc(56 * var(--u)));
    padding: 0 calc(30 * var(--u));
    font-size: max(15px, calc(22 * var(--u)));
  }

  @media (hover: hover) {
    button:enabled:not(.main):hover {
      background: var(--chip-lit);
    }

    .main:enabled:hover {
      scale: 1.03;
    }
  }

  button:enabled:active {
    scale: 0.97;
  }

  button:disabled {
    background: var(--chip);
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) button {
    height: max(48px, calc(64 * var(--u)));
    padding: 0 calc(14 * var(--u));
    font-size: max(15px, calc(21 * var(--u)));
  }

  :global([data-layout~='turned']) button {
    height: max(44px, calc(52 * var(--u)));
    padding: 0 calc(22 * var(--u));
    font-size: max(14px, calc(19 * var(--u)));
  }

  :global([data-layout~='turned']) .main {
    padding: 0 calc(32 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .slim {
    height: max(44px, calc(46 * var(--u)));
    padding: 0 calc(18 * var(--u));
    font-size: max(15px, calc(17 * var(--u)));
  }
</style>
