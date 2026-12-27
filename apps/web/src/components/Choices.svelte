<script lang="ts" module>
  export interface Choice<Id> {
    id: Id;
    title: string;
    detail?: string;
  }
</script>

<script lang="ts" generics="Id extends string">
  import Lens from './Lens.svelte';

  interface Props {
    items: readonly Choice<Id>[];
    label: string;
    current?: Id;
    onpick: (id: Id) => void;
  }

  let { items, label, current, onpick }: Props = $props();

  let list: HTMLElement;

  function moveFocus(event: KeyboardEvent, index: number) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    event.stopPropagation();
    list.querySelectorAll('button')[(index + step + items.length) % items.length]?.focus();
  }

  const focus = (isCurrent: boolean) => (button: HTMLElement) => {
    if (isCurrent) button.scrollIntoView({ block: 'nearest' });
  };
</script>

<div class="choices" role="radiogroup" aria-label={label} bind:this={list}>
  <Lens at={items.findIndex(({ id }) => id === current)} />
  {#each items as { id, title, detail }, index (id)}
    <button
      role="radio"
      aria-checked={id === current}
      onkeydown={(event) => moveFocus(event, index)}
      onclick={() => onpick(id)}
      {@attach focus(id === current)}
    >
      <span>{title}</span>
      {#if detail}<small>{detail}</small>{/if}
    </button>
  {/each}
</div>

<style>
  .choices {
    --lens-round: calc(26 * var(--u));

    isolation: isolate;
    position: relative;
    display: grid;
    gap: calc(2 * var(--u));
  }

  button {
    display: grid;
    align-content: center;
    gap: calc(2 * var(--u));
    min-height: max(44px, calc(58 * var(--u)));
    padding: calc(9 * var(--u)) calc(22 * var(--u));
    border-radius: calc(26 * var(--u));
    text-align: left;
    line-height: 1.25;
    transition:
      background 0.2s ease,
      color 0.2s ease;
  }

  span {
    font-size: max(16px, calc(23 * var(--u)));
  }

  small {
    font-size: max(13px, calc(17 * var(--u)));
    color: var(--soft);
    text-wrap: pretty;
  }

  [aria-checked='true'] {
    color: var(--on);
  }

  [aria-checked='true'] small {
    color: inherit;
  }

  @media (hover: hover) {
    button[aria-checked='false']:hover {
      background: var(--chip);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    span {
      font-size: max(16px, calc(19 * var(--u)));
    }

    small {
      font-size: max(13px, calc(14.5 * var(--u)));
    }

    button {
      min-height: max(44px, calc(50 * var(--u)));
      padding: calc(7 * var(--u)) calc(18 * var(--u));
    }
  }

  :global([data-layout~='turned']) .choices {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
</style>
