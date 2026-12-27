<script lang="ts">
  import { tipOf, type Shortcut } from '../play/keyboard';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';
  import PowerImage from './PowerImage.svelte';
  import { land } from './transitions';

  interface Props {
    icon: IconName;
    isPictured?: boolean;
    label: string;
    disabled?: boolean;
    pressed?: boolean;
    shortcut?: Shortcut;
    title?: string;
    amount?: number;
    charge?: number;
    anchor?: string;
    name?: string;
    onclick: () => void;
  }

  let {
    icon,
    isPictured = false,
    label,
    disabled = false,
    pressed,
    shortcut,
    title,
    amount,
    charge,
    anchor,
    name,
    onclick,
  }: Props = $props();
</script>

<button
  class={{
    pictured: isPictured,
    on: pressed || charge === 1,
    charging: charge !== undefined && charge < 1,
  }}
  aria-pressed={pressed}
  aria-label={name ?? label}
  aria-keyshortcuts={shortcut?.keys}
  title={tipOf(title ?? label, shortcut)}
  data-anchor={anchor}
  style:--charge={charge}
  {disabled}
  {onclick}
>
  {#if isPictured}<i in:land><PowerImage name={icon} /></i>{:else}<Icon
      name={icon}
      size={32}
    />{/if}
  <span>{label}</span>
  {#if amount !== undefined}
    {#key amount}<small aria-hidden="true" in:land>{amount}</small>{/key}
  {/if}
</button>

<style>
  button {
    position: relative;
    display: flex;
    align-items: center;
    gap: calc(18 * var(--u));
    min-width: 0;
    height: max(46px, calc(68 * var(--u)));
    padding: 0 calc(22 * var(--u));
    border-radius: 999px;
    font-size: max(15px, calc(24 * var(--u)));
    line-height: 1.2;
    white-space: nowrap;
    transition:
      background 0.25s ease,
      color 0.25s ease,
      scale 0.2s ease;
  }

  button > :global(svg) {
    width: max(22px, calc(32 * var(--u)));
  }

  button > :global(*) {
    position: relative;
  }

  small {
    display: grid;
    place-items: center;
    min-width: 1.7em;
    height: 1.7em;
    margin-left: auto;
    border-radius: 1em;
    background: var(--fill);
    color: var(--on);
    font-size: max(12px, calc(15 * var(--u)));
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  :global(.pills) > button {
    gap: calc(16 * var(--u));
    height: max(46px, calc(62 * var(--u)));
    padding: 0 calc(24 * var(--u));
    background: var(--chip);
    font-size: max(15px, calc(22 * var(--u)));
  }

  :global(.pills) > button > :global(svg) {
    width: max(20px, calc(27 * var(--u)));
  }

  :global(.pills):has(> :global(:nth-child(4))) > button {
    height: calc(54 * var(--u));
  }

  button > i {
    --power: calc(52 * var(--u));

    flex: none;
    margin: 0 calc(-7 * var(--u)) 0 calc(-10 * var(--u));
  }

  .charging {
    overflow: clip;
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

  button.on {
    background: var(--fill);
    color: var(--on);
  }

  @media (hover: hover) {
    button:enabled:not(.on):hover {
      background: var(--chip);
    }

    :global(.pills) > button:enabled:not(.on):hover {
      background: var(--chip-lit);
    }
  }

  button:enabled:active {
    scale: 0.97;
  }

  button:disabled > :global(*) {
    opacity: 0.42;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    button {
      flex: 1 1 0;
      flex-direction: column;
      justify-content: center;
      gap: calc(4 * var(--u));
      height: max(48px, calc(62 * var(--u)));
      padding: 0;
      border-radius: calc(18 * var(--u));
      font-size: max(11.5px, calc(13.5 * var(--u)));
    }

    button > :global(svg) {
      width: max(22px, calc(27 * var(--u)));
    }

    button > i {
      --power: calc(36 * var(--u));

      margin: 0 calc(-3 * var(--u)) 0 calc(-8 * var(--u));
    }

    :global(.pills):has(> :global(:nth-child(4))) > button > i {
      --power: calc(32 * var(--u));

      margin: calc(-4 * var(--u)) 0;
    }

    small {
      position: absolute;
      top: calc(4 * var(--u));
      left: calc(50% + 4 * var(--u));
      min-width: 1.5em;
      height: 1.5em;
      margin: 0;
      font-size: max(11px, calc(12 * var(--u)));
    }

    :global(.pills) > button {
      flex-direction: row;
      gap: calc(8 * var(--u));
      height: max(46px, calc(56 * var(--u)));
      border-radius: 999px;
      font-size: max(14px, calc(16.5 * var(--u)));
    }

    :global(.pills) > button > :global(svg) {
      width: max(18px, calc(22 * var(--u)));
    }

    :global(.pills):has(> :global(:nth-child(4))) > button {
      flex-direction: column;
      gap: 0;
      border-radius: calc(20 * var(--u));
      font-size: max(12px, calc(14 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    button,
    :global(.pills) > button {
      justify-content: center;
      height: max(40px, calc(48 * var(--u)));
      padding: 0;
      border-radius: calc(16 * var(--u));
      background: var(--chip);
    }

    button > :global(svg),
    :global(.pills) > button > :global(svg) {
      width: max(22px, calc(26 * var(--u)));
    }

    button > i {
      --power: calc(38 * var(--u));

      margin: 0;
    }

    button span {
      display: none;
    }

    small {
      position: absolute;
      top: calc(3 * var(--u));
      right: calc(8 * var(--u));
      margin: 0;
      min-width: 1.4em;
      height: 1.4em;
      font-size: max(11px, calc(12 * var(--u)));
    }
  }
</style>
