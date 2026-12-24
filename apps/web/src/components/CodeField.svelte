<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends HTMLInputAttributes {
    code: string;
    oncomplete: (code: string) => void;
  }

  let { code = $bindable(), oncomplete, ...rest }: Props = $props();

  let field: HTMLInputElement;

  export function focus() {
    field.focus();
  }

  function clean() {
    code = field.value.replace(/[^1-9]/g, '').slice(-CODE_LENGTH);
    field.value = code;
    if (code.length === CODE_LENGTH) oncomplete(code);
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
