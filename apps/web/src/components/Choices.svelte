<script lang="ts" generics="Item extends { id: string; title: string }">
  import { untrack, type Snippet } from 'svelte';
  import { prefersReducedMotion, Spring } from 'svelte/motion';
  import { MediaQuery } from 'svelte/reactivity';

  import { rise } from './transitions';

  const isLow = new MediaQuery('max-height: 340px');

  interface Props {
    items: readonly Item[];
    label: string;
    icon?: Snippet<[item: Item]>;
    detail?: Snippet<[item: Item]>;
    onpick: (item: Item) => void;
    first?: number;
    current?: number;
    large?: boolean;
    dense?: boolean;
    stacked?: boolean;
  }

  let {
    items,
    label,
    icon,
    detail,
    onpick,
    first = 0,
    current = $bindable(first),
    large = false,
    dense = false,
    stacked = false,
  }: Props = $props();

  let list: HTMLElement;

  const columns = $derived(dense && isLow.current ? 2 : 1);
  const rows = $derived(Math.ceil(items.length / columns));

  const lens = new Spring(
    untrack(() => placeOf(current)),
    { stiffness: 0.16, damping: 0.7 },
  );
  const shape = $derived.by(() => {
    const [width, height] = [100 / columns, 100 / rows];
    const { row, column } = lens.current;
    const pull = Math.min(Math.abs(lens.target.row - row) * 0.12, 0.3);
    const top = Math.max(0, (row - pull / 2) * height);
    const bottom = Math.max(0, 100 - (row + 1 + pull / 2) * height);
    const left = column * width;
    const right = 100 - (column + 1) * width;
    const side = large ? '0px' : 'calc(10 * var(--u))';
    const margin = large ? '0px' : `min(${side}, calc(9cqh / ${rows}))`;
    const corner = `calc(${large ? 66 : 30} * var(--u))`;
    const edges = [
      `calc(${top}% + ${margin})`,
      `calc(${right}% + ${side})`,
      `calc(${bottom}% + ${margin})`,
      `calc(${left}% + ${side})`,
    ];
    return `inset(${edges.join(' ')} round ${corner})`;
  });

  $effect(() => {
    lens.set(placeOf(current), { instant: prefersReducedMotion.current });
  });

  function placeOf(index: number) {
    return { row: index % rows, column: Math.floor(index / rows) };
  }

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

<div
  class={['choices', { large, dense, stacked }]}
  bind:this={list}
  role="group"
  aria-label={label}
  style:--rows={rows}
>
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
    display: grid;
    grid-template-rows: repeat(var(--rows), minmax(0, 1fr));
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
  }

  .row {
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

  :global([data-layout~='phone']) .choices:not(.large) {
    .row {
      gap: calc(18 * var(--u));
      padding: 0 calc(28 * var(--u));
    }

    .title {
      font-size: min(calc(38 * var(--u)), calc(42cqh / var(--rows)));
    }

    .detail {
      max-width: none;
      font-size: max(12px, calc(16 * var(--u)));
      line-height: 1.3;
    }
  }

  :global([data-layout~='phone']) .choices.dense .title {
    font-size: calc(28 * var(--u));
  }

  :global([data-layout~='phone']) {
    .stacked .row {
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
    }

    .stacked .lens .title {
      translate: none;
    }

    .stacked .detail {
      max-width: calc(330 * var(--u));
      font-size: max(14px, calc(19 * var(--u)));
      line-height: 1.4;
      text-align: left;
      text-wrap: pretty;
    }
  }

  @media (max-height: 340px) {
    .dense .detail {
      display: none;
    }
  }

  :global([data-layout~='upright']) {
    .large .row {
      padding: 0 calc(30 * var(--u));
    }

    .large .title {
      gap: calc(26 * var(--u));
      font-size: calc(42 * var(--u));
    }
  }
</style>
