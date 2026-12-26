<script lang="ts">
  import type { SignInWay } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import { sendCode } from '../../account/api';
  import Field from '../../components/Field.svelte';
  import Pill from '../../components/Pill.svelte';
  import { RequestFailed } from '../../network/request';
  import { WAYS, codeProblem, text } from '../../text';
  import AccountFrame from './AccountFrame.svelte';
  import CodeForm from './CodeForm.svelte';

  let { back, wasRefused }: { back: string; wasRefused: boolean } = $props();

  const isEmailOnly = $derived(account.ways.every((way) => way === 'email'));

  let way = $state<SignInWay | null>(null);
  let email = $state('');
  let wasSent = $state(false);
  let isBusy = $state(false);
  let problem = $derived(wasRefused ? text.notSignedIn : '');

  const step = $derived.by(() => {
    if (wasSent) return 'code';
    return way === 'email' || isEmailOnly ? 'email' : 'ways';
  });
  const advice = $derived(
    { ways: text.whyAccount, email: text.codeByEmail, code: text.codeSent(email.trim()) }[step],
  );

  async function attempt(work: () => Promise<void>) {
    if (isBusy) return;
    isBusy = true;
    problem = '';
    try {
      await work();
    } catch (error) {
      problem = error instanceof RequestFailed ? codeProblem(error) : text.notOpened;
    } finally {
      isBusy = false;
    }
  }

  function pick(id: SignInWay) {
    if (id === 'email') way = id;
    else void attempt(() => account.enterWith(id, back));
  }

  function askForCode(event?: SubmitEvent) {
    event?.preventDefault();
    return attempt(async () => {
      await sendCode(email.trim());
      wasSent = true;
    });
  }

  function goBack() {
    problem = '';
    if (wasSent) wasSent = false;
    else way = null;
  }
</script>

<AccountFrame
  title={step === 'code' ? text.askCode : text.account}
  detail={problem || advice}
  isAlert={problem !== ''}
  lift={step === 'code' ? 90 : 45}
>
  {#if step === 'ways'}
    {#each account.ways as id (id)}
      <Pill main={id === 'email'} disabled={isBusy} onclick={() => pick(id)}>{WAYS[id]}</Pill>
    {/each}
  {:else if step === 'email'}
    <form onsubmit={askForCode}>
      <Field
        type="email"
        aria-label={text.askEmail}
        placeholder={text.yourEmail}
        autocomplete="email"
        autocapitalize="off"
        focused
        required
        bind:value={email}
      />
      <Pill main disabled={isBusy || !email.includes('@')} type="submit">{text.sendCode}</Pill>
    </form>
    {#if !isEmailOnly}<Pill onclick={goBack}>{text.back}</Pill>{/if}
  {:else}
    <CodeForm
      failed={problem !== ''}
      onanswer={(code) => attempt(() => account.enterWithCode(email.trim(), code))}
    />
    <div class="again">
      <Pill disabled={isBusy} onclick={() => askForCode()}>{text.sendAnother}</Pill>
      <Pill onclick={goBack}>{text.changeEmail}</Pill>
    </div>
  {/if}
</AccountFrame>

<style>
  form {
    display: contents;
  }

  .again {
    display: grid;
    gap: inherit;
  }

  :global([data-layout~='turned']) .again {
    grid-template-columns: repeat(2, minmax(0, 1fr));

    & > :global(button) {
      padding: 0 calc(6 * var(--u));
    }
  }
</style>
