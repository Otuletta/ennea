<script lang="ts">
  import type { Shortcut } from '../play/keyboard';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props {
    icon: IconName;
    label: string;
    disabled?: boolean;
    pressed?: boolean;
    shortcut?: Shortcut;
    title?: string;
    bare?: boolean;
    charge?: number;
    anchor?: string;
    name?: string;
    onclick: () => void;
  }

  let {
    icon,
    label,
    disabled = false,
    pressed,
    shortcut,
    title,
    bare = false,
    charge,
    anchor,
    name,
    onclick,
  }: Props = $props();

  const tip = $derived(
    [title ?? label, shortcut && `(${shortcut.shown})`].filter(Boolean).join(' '),
  );
</script>

<button
  class={{ on: pressed || charge === 1, bare, charging: charge !== undefined && charge < 1 }}
  aria-pressed={pressed}
  aria-label={name ?? (bare ? label : undefined)}
  aria-keyshortcuts={shortcut?.keys}
  title={tip}
  data-anchor={anchor}
  style:--charge={charge}
  {disabled}
  {onclick}
>
  <Icon name={icon} size={25} />
  {#if !bare}<span>{label}</span>{/if}
</button>

<style>
  button {
    position: relative;
    display: flex;
    flex: 1.7 1 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(3 * var(--u));
    min-width: 0;
    height: max(44px, calc(74 * var(--u)));
    overflow: clip;
    border-radius: calc(24 * var(--u));
    background: var(--chip);
    font-size: max(12px, calc(17 * var(--u)));
    line-height: 1.2;
    white-space: nowrap;
    transition:
      background 0.25s ease,
      color 0.25s ease,
      opacity 0.25s ease,
      scale 0.2s ease;
  }

  .bare {
    flex-grow: 1;
  }

  button > :global(*) {
    position: relative;
  }

  .charging::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--chip-lit);
    transform: scaleX(var(--charge));
    transform-origin: 0;
    transition: transform 0.4s var(--glide);
  }

  .on {
    background: var(--fill);
    color: var(--on);
  }

  @media (hover: hover) {
    button:enabled:not(.on):hover {
      background: var(--chip-lit);
    }
  }

  button:enabled:active {
    scale: 0.95;
  }

  button:disabled > :global(*) {
    opacity: 0.42;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) button {
    height: max(44px, calc(52 * var(--u)));
    border-radius: 999px;
    font-size: max(12px, calc(15 * var(--u)));
  }

  :global([data-layout~='upright']) button {
    gap: calc(1 * var(--u));
    line-height: 1.1;
  }

  :global([data-layout='tall']) button {
    flex-direction: row;
    gap: calc(7 * var(--u));
  }

  :global([data-layout~='turned']) button {
    height: max(38px, calc(48 * var(--u)));
    border-radius: calc(16 * var(--u));

    & span {
      display: none;
    }
  }
</style>
