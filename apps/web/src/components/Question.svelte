<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  import { rise } from './transitions';

  const LARGEST = 76;
  const SMALLEST = 24;
  const ROOM = 1_100;

  interface Props extends HTMLInputAttributes {
    form: string;
    title: string;
    label: string;
    value: string;
    onanswer: () => void;
  }

  let { form, title, label, value = $bindable(), onanswer, ...rest }: Props = $props();

  const size = $derived(Math.max(SMALLEST, Math.min(LARGEST, ROOM / value.length)));

  function submit(event: SubmitEvent) {
    event.preventDefault();
    onanswer();
  }
</script>

<form id={form} onsubmit={submit} in:rise|global={{ delay: 120 }}>
  <p>{title}</p>
  <label for="answer">{label}</label>
  <input
    id="answer"
    spellcheck="false"
    style:--size={size}
    bind:value
    {@attach (field) => field.focus()}
    {...rest}
  />
</form>

<style>
  form {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  p {
    max-width: calc(520 * var(--u));
    margin: 0 0 calc(40 * var(--u));
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.4;
    text-align: center;
    text-wrap: balance;
    color: var(--soft);
  }

  label {
    font-size: max(16px, calc(26 * var(--u)));
    font-weight: 500;
  }

  input {
    width: 86%;
    height: calc(106 * var(--u));
    margin-top: calc(10 * var(--u));
    font-size: calc(var(--size) * var(--u));
    font-weight: 250;
    letter-spacing: -0.02em;
    text-align: center;
    caret-color: var(--ink);
    outline: none;
  }
</style>
