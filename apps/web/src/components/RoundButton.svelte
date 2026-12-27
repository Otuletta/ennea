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
    main?: boolean;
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
    main = false,
    disabled = false,
    shortcut,
    onclick,
    children,
  }: Props = $props();
</script>

<button
  class={{ filled, main }}
  aria-label={label}
  aria-keyshortcuts={shortcut?.keys}
  title={tipOf(label, shortcut)}
  {disabled}
  {onclick}
>
  {#if icon}<Icon name={icon} size={26} />{/if}
  {@render children?.()}
  {#if badge > 0}<Badge amount={badge} />{/if}
</button>

<style>
  button {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: max(44px, calc(58 * var(--u)));
    height: max(44px, calc(58 * var(--u)));
    border-radius: 50%;
    transition:
      scale 0.28s var(--bounce),
      background 0.2s ease,
      opacity 0.2s ease;
  }

  .filled {
    background: var(--chip);
  }

  .main {
    background: var(--fill);
    color: var(--on);
  }

  button:disabled {
    opacity: 0.35;
  }

  button:enabled:active {
    scale: 0.94;
  }

  @media (hover: hover) {
    button:enabled:not(.main):hover {
      background: var(--chip);
    }

    button.filled:enabled:not(.main):hover {
      background: var(--chip-lit);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) button {
    width: max(44px, calc(46 * var(--u)));
    height: max(44px, calc(46 * var(--u)));
  }
</style>
