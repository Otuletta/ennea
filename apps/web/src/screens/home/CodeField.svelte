<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  import { text } from '../../text/es';

  interface Props {
    code: string;
    onfocus: () => void;
    oncomplete: (code: string) => void;
  }

  let { code = $bindable(), onfocus, oncomplete }: Props = $props();

  let field: HTMLInputElement;

  export function focus() {
    field.focus();
  }

  function clean() {
    code = field.value.replace(/[^1-9]/g, '').slice(0, CODE_LENGTH);
    field.value = code;
    if (code.length === CODE_LENGTH) oncomplete(code);
  }
</script>

<input
  bind:this={field}
  value={code}
  inputmode="numeric"
  autocomplete="off"
  aria-label={text.roomCode}
  {onfocus}
  onpointerenter={onfocus}
  oninput={clean}
/>

<style>
  input {
    position: absolute;
    inset: auto 0 0;
    height: 25%;
    width: 100%;
    color: transparent;
    caret-color: transparent;
    outline: none;
    cursor: pointer;
  }
</style>
