<script lang="ts">
  import type { Snippet } from 'svelte';

  import { tipOf, type Shortcut } from '../play/keyboard';
  import Badge from './Badge.svelte';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props {
    icon?: IconName;
    label: string;
    badge?: number;
    filled?: boolean;
    disabled?: boolean;
    shortcut?: Shortcut;
    onclick: (event: MouseEvent & { currentTarget: HTMLButtonElement }) => void;
    children?: Snippet;
  }

  let {
    icon,
    label,
    badge = 0,
    filled = false,
    disabled = false,
    shortcut,
    onclick,
    children,
  }: Props = $props();
</script>

<button
  class={{ filled }}
  aria-label={label}
  aria-keyshortcuts={shortcut?.keys}
  title={tipOf(label, shortcut)}
  {disabled}
  {onclick}
>
  {#if icon}<Icon name={icon} size={33} />{/if}
  {@render children?.()}
  {#if badge > 0}<Badge amount={badge} />{/if}
</button>

<style>
  button {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: max(44px, calc(60 * var(--u)));
    height: max(44px, calc(60 * var(--u)));
    border-radius: 999px;
    transition:
      background 0.2s ease,
      opacity 0.2s ease;
  }

  .filled {
    width: max(46px, calc(72 * var(--u)));
    height: max(46px, calc(72 * var(--u)));
    background: var(--chip);
  }

  button:disabled {
    opacity: 0.35;
  }

  @media (hover: hover) {
    button:enabled:hover {
      background: var(--chip);
    }

    .filled:enabled:hover {
      background: var(--chip-lit);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) button {
    width: max(44px, calc(48 * var(--u)));
    height: max(44px, calc(48 * var(--u)));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .filled {
    width: max(48px, calc(64 * var(--u)));
    height: max(48px, calc(64 * var(--u)));
  }

  :global([data-layout~='turned']) .filled {
    width: max(44px, calc(52 * var(--u)));
    height: max(44px, calc(52 * var(--u)));
  }
</style>
