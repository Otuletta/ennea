<script lang="ts" generics="Id extends string">
  import Choices, { type Choice } from './Choices.svelte';
  import Dropdown from './Dropdown.svelte';

  interface Props {
    label: string;
    items: readonly Choice<Id>[];
    value: Id;
    disabled?: boolean;
    above?: boolean;
    toRight?: boolean;
    onpick: (id: Id) => void;
  }

  let { label, items, value, disabled, above, toRight, onpick }: Props = $props();

  let open = $state(false);

  const shown = $derived(items.find(({ id }) => id === value)?.title ?? '');

  function pick(id: Id) {
    open = false;
    onpick(id);
  }
</script>

<Dropdown bind:open {shown} label="{label}: {shown}" title={label} {disabled} {above} {toRight}>
  <Choices {items} {label} current={value} onpick={pick} />
</Dropdown>
