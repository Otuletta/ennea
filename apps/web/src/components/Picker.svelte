<script lang="ts" generics="Id extends string">
  import type { Snippet } from 'svelte';

  import Choices, { type Choice } from './Choices.svelte';
  import Dropdown from './Dropdown.svelte';

  interface Props {
    label: string;
    items: readonly Choice<Id>[];
    value: Id;
    disabled?: boolean;
    toRight?: boolean;
    onpick: (id: Id) => void;
    foot?: Snippet<[close: () => void]>;
  }

  let { label, items, value, disabled, toRight, onpick, foot }: Props = $props();

  let open = $state(false);

  const shown = $derived(items.find(({ id }) => id === value)?.title ?? '');

  function pick(id: Id) {
    open = false;
    onpick(id);
  }
</script>

<Dropdown bind:open {shown} label="{label}: {shown}" title={label} {disabled} {toRight}>
  <Choices {items} {label} current={value} onpick={pick} />
  {@render foot?.(() => (open = false))}
</Dropdown>
