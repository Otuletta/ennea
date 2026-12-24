<script lang="ts" generics="Item extends { id: string; title: string }">
  import type { Snippet } from 'svelte';
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  import { rise } from './transitions';

  interface Props {
    items: readonly Item[];
    label: string;
    icon?: Snippet<[item: Item]>;
    detail?: Snippet<[item: Item]>;
    onpick: (item: Item) => void;
    current?: number;
    large?: boolean;
  }

  let {
    items,
    label,
    icon,
    detail,
    onpick,
    current = $bindable(0),
    large = false,
  }: Props = $props();

  let list: HTMLElement;

  const lens = new Spring(current, { stiffness: 0.16, damping: 0.7 });
  const shape = $derived.by(() => {
    const row = 100 / items.length;
    const pull = Math.min(Math.abs(lens.target - lens.current) * 0.12, 0.3);
    const top = Math.max(0, (lens.current - pull / 2) * row);
    const bottom = Math.max(0, 100 - (lens.current + 1 + pull / 2) * row);
    const margin = large ? '0px' : 'calc(10 * var(--u))';
    const corner = `calc(${large ? 66 : 30} * var(--u))`;
    return `inset(calc(${top}% + ${margin}) ${margin} calc(${bottom}% + ${margin}) round ${corner})`;
  });

  $effect(() => {
    lens.set(current, { instant: prefersReducedMotion.current });
  });

  function moveFocus(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    current = Math.min(items.length - 1, Math.max(0, current + step));
    list.querySelectorAll('button')[current]?.focus();
  }
</script>

{#snippet content(item: Item)}
  <span class="title">{@render icon?.(item)}{item.title}</span>
  {#if detail}<span class="detail">{@render detail(item)}</span>{/if}
{/snippet}

<div class={['choices', { large }]} bind:this={list} role="group" aria-label={label}>
  {#each items as item, index (item.id)}
    <button
      class="row"
      onpointerenter={() => (current = index)}
      onfocus={() => (current = index)}
      onkeydown={moveFocus}
      onclick={() => onpick(item)}
      in:rise|global={{ delay: 60 + index * 45 }}
    >
      {@render content(item)}
    </button>
  {/each}
  <div class="lens" aria-hidden="true" style:clip-path={shape}>
    {#each items as item (item.id)}
      <div class="row">{@render content(item)}</div>
    {/each}
  </div>
</div>

<style>
  .choices,
  .lens {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
  }

  .row {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: calc(28 * var(--u));
    min-height: 0;
    padding: 0 calc(48 * var(--u));
    text-align: left;
    outline: none;
  }

  .title {
    display: flex;
    align-items: center;
    gap: calc(34 * var(--u));
    font-size: calc(44 * var(--u));
    font-weight: 300;
    line-height: 1.1;
    letter-spacing: -0.015em;
    white-space: nowrap;
    transition: translate 0.4s var(--glide);
  }

  .detail {
    max-width: calc(290 * var(--u));
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.35;
    text-align: right;
    text-wrap: balance;
    color: var(--soft);
  }

  .lens {
    background: var(--lens);
    color: var(--lens-ink);
    pointer-events: none;
  }

  .lens .title {
    font-weight: 450;
    translate: calc(6 * var(--u));
  }

  .lens .detail {
    color: inherit;
    font-weight: 500;
  }

  .large .title {
    font-size: calc(62 * var(--u));
    font-weight: 250;
  }
</style>
