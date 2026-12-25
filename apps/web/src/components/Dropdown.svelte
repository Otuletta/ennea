<script lang="ts">
  import type { Snippet } from 'svelte';

  import { layout } from '../layout/layout.svelte';
  import Icon from './Icon.svelte';
  import Sheet from './Sheet.svelte';
  import { rise } from './transitions';

  interface Props {
    shown: string;
    label: string;
    title: string;
    warning?: string;
    isHeading?: boolean;
    above?: boolean;
    open?: boolean;
    children: Snippet;
  }

  let {
    shown,
    label,
    title,
    warning,
    isHeading = false,
    above = false,
    open = $bindable(false),
    children,
  }: Props = $props();

  let dropdown: HTMLElement;
  let trigger: HTMLButtonElement;

  function closeFromOutside(event: PointerEvent) {
    if (open && !dropdown.contains(event.target as Node)) open = false;
  }

  function handleKey(event: KeyboardEvent) {
    if (!open) return;
    event.stopPropagation();

    if (event.key === 'Escape') {
      open = false;
      trigger.focus();
    } else if (!layout.isPhone && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      const buttons = [...dropdown.querySelectorAll('button')];
      const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = current + (event.key === 'ArrowDown' ? 1 : -1);
      buttons.at(next % buttons.length)?.focus();
    }
  }
</script>

<svelte:window onpointerdown={closeFromOutside} />

<div class="dropdown" bind:this={dropdown} onkeydown={handleKey} role="presentation">
  <svelte:element this={isHeading ? 'h1' : 'div'} class="head">
    <button
      class={['trigger', { open }]}
      bind:this={trigger}
      aria-expanded={open}
      aria-label={label}
      onclick={() => (open = !open)}
    >
      {shown}<Icon name="chevron" size={22} />
    </button>
  </svelte:element>

  {#if open && layout.isPhone}
    <Sheet {title} {warning} onclose={() => (open = false)}>{@render children()}</Sheet>
  {:else if open}
    <div class={['popover', { above }]} transition:rise={{ duration: 220 }}>
      <h2>{title}</h2>
      {#if warning}<p>{warning}</p>{/if}
      {@render children()}
    </div>
  {/if}
</div>

<style>
  .dropdown {
    position: relative;
    width: max-content;
  }

  .head {
    margin: 0;
    font: inherit;
  }

  .trigger {
    display: flex;
    align-items: center;
    gap: calc(4 * var(--u));
    min-height: var(--trigger-height, max(36px, calc(44 * var(--u))));
    padding: var(--trigger-room, 0);
    border-radius: calc(40 * var(--u));
    background: var(--trigger-ground, none);
    font-size: inherit;
    font-weight: 500;
    white-space: nowrap;
    color: var(--soft);
    transition: color 0.2s ease;
  }

  .open {
    color: var(--ink);
  }

  @media (hover: hover) {
    .trigger:hover {
      color: var(--ink);
    }
  }

  .trigger :global(svg) {
    transition: transform 0.3s var(--glide);
  }

  .open :global(svg) {
    transform: rotate(180deg);
  }

  .popover {
    position: absolute;
    z-index: 2;
    top: 100%;
    left: calc(-20 * var(--u));
    width: max(230px, calc(290 * var(--u)));
    padding: calc(18 * var(--u)) calc(10 * var(--u)) calc(10 * var(--u));
    border-radius: calc(26 * var(--u));
    background: var(--sheet);
    backdrop-filter: blur(20px);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair),
      0 calc(24 * var(--u)) calc(60 * var(--u)) var(--shade);
  }

  .above {
    top: auto;
    bottom: calc(100% + 38 * var(--u));
    left: 50%;
    translate: -50%;
  }

  h2,
  p {
    margin: 0 calc(14 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
    font-weight: 500;
    line-height: 1.4;
    color: var(--soft);
  }

  p {
    color: var(--wrong);
  }

  :global([data-layout~='phone']) .trigger {
    min-height: var(--trigger-height, var(--bar));
  }
</style>
