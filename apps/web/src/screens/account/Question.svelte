<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  import FittedInput from '../../components/FittedInput.svelte';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';

  type Details = 'type' | 'autocomplete' | 'autocapitalize' | 'maxlength';

  interface Props extends Pick<HTMLInputAttributes, Details> {
    form: string;
    question: string;
    value: string;
    onanswer: () => void;
  }

  let { form, question, value = $bindable(), onanswer, ...rest }: Props = $props();

  const id = $props.id();

  function submit(event: SubmitEvent) {
    event.preventDefault();
    onanswer();
  }
</script>

<form id={form} onsubmit={submit} in:rise|global={{ delay: 120 }}>
  <label for={id}>{question}</label>
  <FittedInput
    {id}
    width={layout.isPhone ? 428 : 560}
    largest={layout.isPhone ? 42 : 60}
    required
    bind:value
    {...rest}
  />
</form>

<style>
  form {
    border-bottom: 1px solid var(--rule);
  }

  label {
    display: block;
    font-size: max(16px, calc(26 * var(--u)));
    font-weight: 500;
  }

  :global([data-layout~='phone']) label {
    font-size: max(15px, calc(21 * var(--u)));
    font-weight: 600;
  }
</style>
