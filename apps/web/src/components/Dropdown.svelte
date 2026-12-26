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
    disabled?: boolean;
    above?: boolean;
    toRight?: boolean;
    open?: boolean;
    children: Snippet;
  }

  let {
    shown,
    label,
    title,
    disabled = false,
    above = false,
    toRight = false,
    open = $bindable(false),
    children,
  }: Props = $props();

  let dropdown: HTMLElement;
  let trigger: HTMLButtonElement;

  const isSheet = $derived(layout.isPhone || layout.isTall);

  function closeFromOutside(event: PointerEvent) {
    if (open && !dropdown.contains(event.target as Node)) open = false;
  }

  function handleKey(event: KeyboardEvent) {
    if (!open) return;
    event.stopPropagation();
    if (event.key === 'Escape') {
      open = false;
      trigger.focus();
    } else if (!isSheet && event.key === 'ArrowDown') {
      event.preventDefault();
      dropdown.querySelector<HTMLElement>('.popover button')?.focus();
    }
  }
</script>

<svelte:window onpointerdown={closeFromOutside} />

<div class="dropdown" bind:this={dropdown} onkeydown={handleKey} role="presentation">
  <button
    class={['trigger', { open }]}
    bind:this={trigger}
    aria-expanded={open}
    aria-label={label}
    {disabled}
    onclick={() => (open = !open)}
  >
    <span>{shown}</span>
    {#if !disabled}<Icon name="chevron" size={25} />{/if}
  </button>

  {#if open && isSheet}
    <Sheet {title} onclose={() => (open = false)}>{@render children()}</Sheet>
  {:else if open}
    <div class={['popover', { above, right: toRight }]} transition:rise={{ duration: 200 }}>
      {@render children()}
    </div>
  {/if}
</div>

<style>
  .dropdown {
    position: relative;
    min-width: 0;
    max-width: 100%;
  }

  .trigger {
    display: flex;
    align-items: center;
    gap: calc(7 * var(--u));
    max-width: 100%;
    min-height: max(44px, calc(46 * var(--u)));
    font-size: var(--trigger-size, max(15px, calc(25 * var(--u))));
    line-height: 1.2;
    white-space: nowrap;
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .trigger > :global(svg) {
    transition: rotate 0.3s var(--glide);
  }

  .open > :global(svg) {
    rotate: 180deg;
  }

  .popover {
    position: absolute;
    z-index: 3;
    top: calc(100% + 6 * var(--u));
    left: calc(-22 * var(--u));
    width: max(300px, calc(440 * var(--u)));
    max-height: calc(560 * var(--u));
    padding: calc(10 * var(--u));
    overflow-y: auto;
    scrollbar-width: none;
    border-radius: calc(36 * var(--u));
    background: var(--sheet);
    box-shadow: 0 calc(20 * var(--u)) calc(60 * var(--u)) var(--shade);
  }

  .above {
    top: auto;
    bottom: calc(100% + 6 * var(--u));
  }

  .right {
    right: calc(-22 * var(--u));
    left: auto;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .trigger {
    gap: calc(4 * var(--u));
    font-size: var(--trigger-size, max(15px, calc(18 * var(--u))));
  }
</style>
