<script lang="ts">
  import type { SignInWay } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import { sendCode } from '../../account/api';
  import Actions from '../../components/Actions.svelte';
  import Choices from '../../components/Choices.svelte';
  import Pill from '../../components/Pill.svelte';
  import PrivacyLink from '../../components/PrivacyLink.svelte';
  import { router } from '../../navigation/router.svelte';
  import { RequestFailed } from '../../network/request';
  import { WAYS, codeProblem, text } from '../../text/es';
  import CodeForm from './CodeForm.svelte';
  import Entrance from './Entrance.svelte';
  import Question from './Question.svelte';
  import WayMark from './WayMark.svelte';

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

<Entrance writing={step !== 'ways'}>
  {#snippet status()}
    <div class="advice" role={problem ? 'alert' : undefined}>{problem || advice}</div>
  {/snippet}
  {#snippet beside()}<PrivacyLink />{/snippet}

  {#if step === 'ways'}
    <div class="ways" style:--count={items.length}>
      <Choices {items} label={text.ways} large bind:current onpick={({ id }) => pick(id)}>
        {#snippet icon({ id })}<WayMark way={id} />{/snippet}
      </Choices>
    </div>
  {:else if step === 'email'}
    <Question
      form={FORM}
      question={text.askEmail}
      type="email"
      autocomplete="email"
      autocapitalize="off"
      bind:value={email}
      onanswer={askForCode}
    />
  {:else}
    <CodeForm
      failed={problem !== ''}
      onanswer={(code) => attempt(() => account.enterWithCode(email.trim(), code))}
    />
  {/if}

  {#snippet deck()}
    {#key step}
      <Actions>
        {#if step === 'code'}
          <Pill large onclick={goBack}>{text.changeEmail}</Pill>
          <Pill large disabled={isBusy} onclick={askForCode}>{text.sendAnother}</Pill>
        {:else}
          {#if step === 'email' && !isEmailOnly}
            <Pill large onclick={goBack}>{text.back}</Pill>
          {:else}
            <Pill large onclick={() => router.go({ screen: 'home' })}>{text.playAsGuest}</Pill>
          {/if}
          {#if step === 'email'}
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
        {/if}
      </Actions>
    {/key}
  {/snippet}
</Entrance>

<style>
  .advice {
    overflow-wrap: anywhere;
  }

  .ways {
    position: relative;
    height: calc(var(--count) * 132 * var(--u));
  }

  :global([data-layout~='phone']) .ways {
    height: calc(var(--count) * 87 * var(--u));
  }
</style>
