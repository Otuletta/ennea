<script lang="ts">
  import FittedInput from '../../components/FittedInput.svelte';
  import { rise } from '../../components/transitions';
  import { text } from '../../text/es';

  interface Props {
    id: string;
    email: string;
    onanswer: () => void;
  }

  let { id, email = $bindable(), onanswer }: Props = $props();

  function submit(event: SubmitEvent) {
    event.preventDefault();
    onanswer();
  }
</script>

<form {id} onsubmit={submit} in:rise|global={{ delay: 120 }}>
  <label for="email">{text.askEmail}</label>
  <FittedInput
    id="email"
    width={560}
    largest={60}
    type="email"
    required
    autocomplete="email"
    autocapitalize="off"
    bind:value={email}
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
</style>
