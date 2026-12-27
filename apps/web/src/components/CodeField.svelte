<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLInputAttributes, 'onchange'> {
    code: string;
    length: number;
    onchange: (code: string) => void;
  }

  let { code, length, onchange, ...rest }: Props = $props();

  function clean(field: HTMLInputElement) {
    const typed = field.value.replace(/[^1-9]/g, '').slice(-length);
    onchange(typed);
    field.value = typed;
  }
</script>

<input
  value={code}
  inputmode="numeric"
  oninput={({ currentTarget }) => clean(currentTarget)}
  {...rest}
/>

<style>
  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    color: transparent;
    font-size: 16px;
    caret-color: transparent;
    outline: none;
    cursor: pointer;
  }

  input::selection {
    background: transparent;
  }
</style>
