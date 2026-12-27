<script lang="ts" module>
  import type { IconName } from './icons';

  export interface Segment<Id> {
    id: Id;
    title: string;
    label?: string;
    icon?: IconName;
  }
</script>

<script lang="ts" generics="Id extends string">
  import Icon from './Icon.svelte';
  import Lens from './Lens.svelte';

  interface Props {
    label: string;
    options: readonly Segment<Id>[];
    value: Id;
    onpick: (id: Id, button: HTMLElement) => void;
  }

  let { label, options, value, onpick }: Props = $props();
</script>

<div role="radiogroup" aria-label={label}>
  <Lens at={options.findIndex(({ id }) => id === value)} />
  {#each options as option (option.id)}
    <button
      role="radio"
      aria-checked={option.id === value}
      aria-label={option.label}
      title={option.label}
      onclick={({ currentTarget }) => option.id !== value && onpick(option.id, currentTarget)}
    >
      {#if option.icon}<Icon name={option.icon} size={29} />{:else}{option.title}{/if}
    </button>
  {/each}
</div>

<style>
  div {
    --lens: var(--segment, var(--raised));
    --lens-shadow: 0 calc(2 * var(--u)) calc(8 * var(--u)) var(--lifted);

    isolation: isolate;
    position: relative;
    display: flex;
    width: 100%;
    padding: calc(5 * var(--u));
    border-radius: 999px;
    background: var(--chip);
  }

  button {
    display: grid;
    flex: 1;
    place-items: center;
    min-width: 0;
    height: max(40px, calc(54 * var(--u)));
    border-radius: 999px;
    color: var(--soft);
    font-size: max(15px, calc(21 * var(--u)));
    line-height: 1.2;
    white-space: nowrap;
    transition: color 0.25s ease;
  }

  [aria-checked='true'] {
    color: var(--ink);
    font-weight: 600;
  }

  @media (hover: hover) {
    button:hover {
      color: var(--ink);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    div {
      width: auto;
      padding: calc(4 * var(--u));
    }

    button {
      flex: 1 0 auto;
      min-width: max(42px, calc(44 * var(--u)));
      height: max(40px, calc(42 * var(--u)));
      padding: 0 calc(14 * var(--u));
      font-size: max(14.5px, calc(16 * var(--u)));
    }
  }
</style>
