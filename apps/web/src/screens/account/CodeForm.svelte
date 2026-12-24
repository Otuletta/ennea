<script lang="ts">
  import CodeField from '../../components/CodeField.svelte';
  import CodeSlots from '../../components/CodeSlots.svelte';
  import { rise } from '../../components/transitions';
  import { text } from '../../text/es';

  interface Props {
    email: string;
    failed: boolean;
    onanswer: (code: string) => void;
  }

  let { email, failed, onanswer }: Props = $props();

  let code = $state('');
  let field: CodeField;

  $effect(() => {
    if (failed) code = '';
  });

  $effect(() => field.focus());
</script>

<div class="code" in:rise|global={{ delay: 120 }}>
  <p>{text.codeSent(email.trim())}</p>
  <CodeSlots {code} />
</div>
<CodeField
  bind:this={field}
  bind:code
  aria-label={text.emailCode}
  autocomplete="one-time-code"
  oncomplete={onanswer}
/>

<style>
  .code {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(44 * var(--u));
    font-size: calc(56 * var(--u));
  }

  p {
    max-width: calc(520 * var(--u));
    margin: 0;
    font-size: max(15px, calc(24 * var(--u)));
    line-height: 1.4;
    text-align: center;
    text-wrap: balance;
    overflow-wrap: anywhere;
    color: var(--soft);
  }
</style>
