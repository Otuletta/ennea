<script lang="ts">
  import type { SignInWay } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import { RequestFailed, sendCode } from '../../account/api';
  import Choices from '../../components/Choices.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import Question from '../../components/Question.svelte';
  import Scene from '../../components/Scene.svelte';
  import { land } from '../../components/transitions';
  import { WAYS, WAY_DETAILS, codeProblem, text } from '../../text/es';
  import AccountCorner from './AccountCorner.svelte';
  import CodeForm from './CodeForm.svelte';

  let { back, wasRefused }: { back: string; wasRefused: boolean } = $props();

  const FORM = 'email-form';

  const items = $derived(account.ways.map((id) => ({ id, title: WAYS[id] })));
  const isEmailOnly = $derived(account.ways.every((way) => way === 'email'));

  let current = $state(0);
  let way = $state<SignInWay | null>(null);
  let email = $state('');
  let wasSent = $state(false);
  let isBusy = $state(false);
  let problem = $derived(wasRefused ? text.notSignedIn : '');

  const step = $derived.by(() => {
    if (wasSent) return 'code';
    return way === 'email' || isEmailOnly ? 'email' : 'ways';
  });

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

  function askForCode() {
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

<Scene>
  {#snippet panel()}
    <Panel hero={text.account}>
      {#snippet label()}{/snippet}
      <div role={problem ? 'alert' : undefined}>{problem || text.whyAccount}</div>
    </Panel>
  {/snippet}

  {#snippet slab()}
    {#if step === 'ways'}
      <Choices {items} label={text.ways} bind:current onpick={({ id }) => pick(id)}>
        {#snippet detail({ id })}{WAY_DETAILS[id]}{/snippet}
      </Choices>
    {:else if step === 'email'}
      <Question
        form={FORM}
        title={text.codeByEmail}
        label={text.askEmail}
        type="email"
        required
        autocomplete="email"
        autocapitalize="off"
        bind:value={email}
        onanswer={askForCode}
      />
    {:else}
      <CodeForm
        {email}
        onanswer={(code) => attempt(() => account.enterWithCode(email.trim(), code))}
        failed={problem !== ''}
      />
    {/if}
  {/snippet}

  {#snippet deck()}
    {#if step !== 'ways'}
      <div class="actions" in:land>
        {#if wasSent || !isEmailOnly}
          <Pill large onclick={goBack}>{wasSent ? text.changeEmail : text.back}</Pill>
        {/if}
        {#if wasSent}
          <Pill large disabled={isBusy} onclick={askForCode}>{text.sendAnother}</Pill>
        {:else}
          <Pill
            large
            main={email.includes('@')}
            disabled={isBusy || !email.includes('@')}
            type="submit"
            form={FORM}
          >
            {text.sendCode}
          </Pill>
        {/if}
      </div>
    {/if}
  {/snippet}

  {#snippet corner()}<AccountCorner />{/snippet}
</Scene>

<style>
  .actions {
    display: flex;
    gap: calc(12 * var(--u));
  }
</style>
