<script lang="ts">
  import type { Snippet } from 'svelte';

  import { layout } from '../layout/layout.svelte';
  import Sheet from './Sheet.svelte';
  import Trigger from './Trigger.svelte';
  import { unfold } from './transitions';

  const MARGIN = 24;

  interface Props {
    shown: string;
    label: string;
    title: string;
    disabled?: boolean;
    toRight?: boolean;
    open?: boolean;
    children: Snippet;
  }

  let {
    shown,
    label,
    title,
    disabled = false,
    toRight = false,
    open = $bindable(false),
    children,
  }: Props = $props();

  let dropdown: HTMLElement;
  let trigger = $state<HTMLButtonElement>();

  const isSheet = $derived(layout.isPhone || layout.isTall);

  function keepInside(popover: HTMLElement) {
    const room = innerHeight - MARGIN - trigger!.getBoundingClientRect().bottom;
    popover.style.marginTop = `${Math.min(0, room - popover.offsetHeight)}px`;
  }

  function closeFromOutside(event: PointerEvent) {
    if (open && !dropdown.contains(event.target as Node)) open = false;
  }

  function handleKey(event: KeyboardEvent) {
    if (!open) return;
    event.stopPropagation();
    if (event.key === 'Escape') {
      open = false;
      trigger?.focus();
    } else if (!isSheet && event.key === 'ArrowDown') {
      event.preventDefault();
      dropdown.querySelector<HTMLElement>('.popover button')?.focus();
    }
  }
</script>

<svelte:window onpointerdown={closeFromOutside} />

<div class="dropdown" bind:this={dropdown} onkeydown={handleKey} role="presentation">
  <Trigger
    bind:element={trigger}
    {shown}
    {label}
    {disabled}
    expanded={open}
    onclick={() => (open = !open)}
  />

  {#if open && isSheet}
    <Sheet {title} onclose={() => (open = false)}>{@render children()}</Sheet>
  {:else if open}
    <div
      class={['popover', { right: toRight }]}
      in:unfold
      out:unfold={{ duration: 160 }}
      {@attach keepInside}
    >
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

  .popover {
    position: absolute;
    z-index: 3;
    top: calc(100% + 6 * var(--u));
    left: calc(-22 * var(--u));
    width: max(300px, calc(440 * var(--u)));
    max-height: calc(100dvh - 48px);
    padding: calc(10 * var(--u));
    overflow-y: auto;
    scrollbar-width: none;
    border-radius: calc(36 * var(--u));
    transform-origin: calc(60 * var(--u)) 0;
    background: var(--sheet);
    box-shadow: 0 calc(20 * var(--u)) calc(60 * var(--u)) var(--shade);
  }

  .right {
    right: calc(-22 * var(--u));
    left: auto;
    transform-origin: calc(100% - 60 * var(--u)) 0;
  }
</style>
