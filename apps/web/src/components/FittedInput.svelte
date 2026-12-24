<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  const SMALLEST = 24;
  const LETTER = 0.52;

  interface Props extends HTMLInputAttributes {
    value: string;
    width: number;
    largest: number;
  }

  let { value = $bindable(), width, largest, ...rest }: Props = $props();

  const size = $derived(Math.max(SMALLEST, Math.min(largest, width / LETTER / value.length)));
</script>

<input
  spellcheck="false"
  style:width="calc({width} * var(--u))"
  style:font-size="calc({size} * var(--u))"
  bind:value
  {@attach (field) => field.focus()}
  {...rest}
/>

<style>
  input {
    height: calc(106 * var(--u));
    font-weight: 250;
    letter-spacing: -0.02em;
    text-align: inherit;
    caret-color: var(--ink);
    outline: none;
  }

  :global([data-layout~='phone']) input {
    height: calc(70 * var(--u));
    user-select: text;
    -webkit-user-select: text;
  }
</style>
