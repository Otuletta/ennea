<script lang="ts" generics="Id extends string">
  import Lens from './Lens.svelte';

  interface Props {
    label: string;
    options: Record<Id, string>;
    value: Id;
    onpick: (id: Id, button: HTMLElement) => void;
  }

  let { label, options, value, onpick }: Props = $props();

  const entries = $derived(Object.entries(options) as [Id, string][]);
</script>

<div role="radiogroup" aria-label={label}>
  <Lens at={entries.findIndex(([id]) => id === value)} />
  {#each entries as [id, title] (id)}
    <button
      role="radio"
      aria-checked={id === value}
      onclick={(event) => id !== value && onpick(id, event.currentTarget)}
    >
      {title}
    </button>
  {/each}
</div>

<style>
  div {
    isolation: isolate;
    position: relative;
    display: flex;
    padding: calc(4 * var(--u));
    border-radius: 999px;
    background: var(--chip);
  }

  button {
    min-width: calc(122 * var(--u));
    height: max(40px, calc(54 * var(--u)));
    padding: 0 calc(18 * var(--u));
    border-radius: 999px;
    font-size: max(15px, calc(23 * var(--u)));
    line-height: 1.2;
    white-space: nowrap;
    transition: color 0.25s ease;
  }

  [aria-checked='true'] {
    color: var(--on);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) button {
    min-width: calc(80 * var(--u));
    height: max(44px, calc(44 * var(--u)));
    padding: 0 calc(13 * var(--u));
    font-size: max(14px, calc(17 * var(--u)));
  }
</style>
