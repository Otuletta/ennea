<script lang="ts">
  import type { Snippet } from 'svelte';

  import { tipOf, type Shortcut } from '../play/keyboard';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props {
    icon?: IconName;
    label: string;
    tip?: string;
    news?: boolean;
    pressed?: boolean;
    shortcut?: Shortcut;
    onclick: (event: MouseEvent & { currentTarget: HTMLButtonElement }) => void;
    children?: Snippet;
  }

  let {
    icon,
    label,
    tip = label,
    news = false,
    pressed,
    shortcut,
    onclick,
    children,
  }: Props = $props();
</script>

<button
  aria-label={label}
  aria-pressed={pressed}
  aria-keyshortcuts={shortcut?.keys}
  data-tip={tipOf(tip, shortcut)}
  {onclick}
>
  {#if icon}<Icon name={icon} size={22} />{/if}
  {@render children?.()}
  {#if news}<i></i>{/if}
</button>

<style>
  button {
    display: grid;
    flex: none;
    place-items: center;
    width: max(44px, calc(46 * var(--u)));
    height: max(44px, calc(46 * var(--u)));
    border-radius: 50%;
    font-size: max(13px, calc(14 * var(--u)));
    font-weight: 600;
    letter-spacing: 0.02em;
    transition: background 0.2s ease;
  }

  button > :global(svg) {
    width: max(20px, calc(22 * var(--u)));
  }

  i {
    position: absolute;
    top: 20%;
    right: 18%;
    width: max(8px, calc(9 * var(--u)));
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--accent);
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip);
    }
  }
</style>
