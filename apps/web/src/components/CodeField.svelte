<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends HTMLInputAttributes {
    code: string;
    length: number;
    oncomplete?: () => void;
  }

  let { code = $bindable(), length, oncomplete, ...rest }: Props = $props();

  let field: HTMLInputElement;

  export function focus() {
    field.focus();
  }

  function clean() {
    code = field.value.replace(/[^1-9]/g, '').slice(-length);
    field.value = code;
    if (code.length === length) oncomplete?.();
  }
</script>

<input
  bind:this={field}
  value={code}
  inputmode="numeric"
  autocomplete="off"
  oninput={clean}
  {...rest}
/>

<style>
  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    color: transparent;
    caret-color: transparent;
    outline: none;
    cursor: pointer;
  }
</style>
