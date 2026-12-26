<script lang="ts">
  import type { Shortcut } from '../play/keyboard';
  import Badge from './Badge.svelte';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props {
    icon: IconName;
    label: string;
    disabled?: boolean;
    pressed?: boolean;
    shortcut?: Shortcut;
    title?: string;
    badge?: number;
    stacked?: boolean;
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
    badge = 0,
    stacked = false,
    charge,
    anchor,
    name,
    onclick,
  }: Props = $props();
</script>

<button
  class={{ on: pressed, stacked, charged: charge === 1 }}
  aria-pressed={pressed}
  aria-label={name}
  aria-keyshortcuts={shortcut?.keys}
  {title}
  {disabled}
  {onclick}
>
  {#if shortcut}<kbd aria-hidden="true">{shortcut.shown}</kbd>{/if}
  <span>{label}</span><i
    class={{ charging: charge !== undefined }}
    data-anchor={anchor}
    style:--charge={charge}
  >
    <Icon name={icon} />
    {#if badge > 0}<Badge amount={badge} />{/if}
  </i>
</button>

<style>
  button {
    display: flex;
    align-items: center;
    gap: calc(11 * var(--u));
    border-radius: calc(30 * var(--u));
    font-size: max(13px, calc(17 * var(--u)));
    color: var(--soft);
    transition:
      color 0.2s ease,
      opacity 0.3s ease;
  }

  i {
    position: relative;
    display: grid;
    place-items: center;
    width: max(40px, calc(54 * var(--u)));
    height: max(40px, calc(54 * var(--u)));
    border-radius: 50%;
    background: var(--chip);
    color: var(--ink);
    box-shadow: inset 0 1px 0 var(--hair);
    transition:
      background 0.25s ease,
      color 0.25s ease,
      transform 0.28s var(--bounce);
  }

  kbd {
    display: none;
    min-width: 1.9em;
    padding: 0.2em 0.5em;
    border-radius: 0.55em;
    box-shadow: inset 0 0 0 1px var(--rule);
    font: inherit;
    font-size: max(11px, calc(13 * var(--u)));
    font-weight: 550;
    line-height: 1.4;
    text-align: center;
    white-space: nowrap;
  }

  @media (hover: hover) and (pointer: fine) and (min-width: 1200px) {
    :global([data-layout='wide']) kbd {
      display: block;
    }
  }

  .stacked {
    position: relative;
    flex-direction: column-reverse;
    gap: calc(7 * var(--u));
    min-width: calc(80 * var(--u));

    kbd {
      position: absolute;
      z-index: 1;
      top: calc(36 * var(--u));
      left: calc(50% + 12 * var(--u));
      min-width: 1.6em;
      padding: 0 0.4em;
      border-radius: 0.5em;
      background: var(--sheet-solid);
    }
  }

  .charging::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(var(--gold) calc(var(--charge) * 1turn), var(--rule) 0);
    mask: radial-gradient(closest-side, transparent calc(100% - 3.5px), #000 calc(100% - 3px));
    pointer-events: none;
  }

  .charged {
    color: var(--ink);
  }

  .charged i {
    background: var(--lens);
    color: var(--lens-ink);
  }

  .on {
    color: var(--ink);
  }

  @media (hover: hover) {
    button:enabled:hover {
      color: var(--ink);
    }

    button:enabled:hover i {
      transform: scale(1.07);
    }
  }

  button:enabled:active i {
    transform: scale(0.94);
  }

  .on i {
    background: var(--lens);
    color: var(--lens-ink);
  }

  button:disabled {
    opacity: 0.38;
  }

  :global([data-layout='tall']) {
    button {
      flex-direction: column-reverse;
      gap: calc(8 * var(--u));
      width: calc(114 * var(--u));
    }
  }

  :global([data-layout~='phone']) {
    button {
      flex-direction: column-reverse;
      justify-content: center;
      gap: calc(5 * var(--u));
      min-width: 0;
      height: 100%;
      min-height: 0;
      font-size: max(12px, calc(16 * var(--u)));
      line-height: 1.2;
    }

    i {
      flex: 0 1 max(44px, calc(62 * var(--u)));
      width: auto;
      height: auto;
      min-height: 0;
      aspect-ratio: 1;
      background: var(--key-ground);
    }

    :is(.on, .charged) i {
      background: var(--lens);
    }
  }

  :global([data-layout~='turned']) button {
    font-size: max(11px, calc(16 * var(--u)));
  }
</style>
