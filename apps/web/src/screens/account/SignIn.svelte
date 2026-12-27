<script lang="ts">
  import { CODE_LENGTH, type SignInWay } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import { sendCode } from '../../account/api';
  import CodeDesk from '../../components/CodeDesk.svelte';
  import Field from '../../components/Field.svelte';
  import Figures from '../../components/Figures.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import PrivacyLink from '../../components/PrivacyLink.svelte';
  import Stage from '../../components/Stage.svelte';
  import { CodeEntry } from '../../components/code-entry.svelte';
  import { initialOf } from '../../components/glyphs';
  import { layout } from '../../layout/layout.svelte';
  import { RequestFailed } from '../../network/request';
  import { identity } from '../../room/identity.svelte';
  import { codeProblem, text } from '../../text';

  let { back, wasRefused }: { back: string; wasRefused: boolean } = $props();

  const FORM = 'email-form';

  const entry = new CodeEntry(CODE_LENGTH, (code) =>
    attempt(() => account.enterWithCode(email.trim(), code)),
  );

  let email = $state('');
  let wasSent = $state(false);
  let isBusy = $state(false);
  let problem = $derived(wasRefused ? text.notSignedIn : '');

  const byEmail = $derived(account.ways.includes('email'));
  const providers = $derived(account.ways.filter((way) => way !== 'email'));

  async function attempt(work: () => Promise<void>) {
    if (isBusy) return;
    isBusy = true;
    problem = '';
    try {
      await work();
    } catch (error) {
      problem = error instanceof RequestFailed ? codeProblem(error) : text.notOpened;
      entry.code = '';
    } finally {
      isBusy = false;
    }
  }

  function askForCode(event?: SubmitEvent) {
    event?.preventDefault();
    return attempt(async () => {
      await sendCode(email.trim());
      entry.code = '';
      wasSent = true;
    });
  }

  function changeEmail() {
    problem = '';
    entry.code = '';
    wasSent = false;
  }

  const enterWith = (way: Exclude<SignInWay, 'email'>) =>
    attempt(() => account.enterWith(way, back));
</script>

{#if wasSent}
  <Page
    title={text.askCode}
    detail={problem || text.codeSent(email.trim())}
    isAlert={problem !== ''}
    exit={{ icon: 'close', label: text.back, act: changeEmail }}
  >
    <CodeDesk {entry} label={text.emailCode} autocomplete="one-time-code" />

    {#snippet actions()}
      <Pill onclick={changeEmail}>{text.changeEmail}</Pill>
      <Pill disabled={isBusy} onclick={() => askForCode()}>{text.sendAnother}</Pill>
      <Pill main disabled={isBusy || !entry.isComplete} onclick={() => entry.submit()}>
        {entry.isComplete ? text.enter : text.digitsLeft(entry.missing)}
      </Pill>
    {/snippet}
  </Page>
{:else}
  <Page title={text.account} detail={problem || text.whyAccount} isAlert={problem !== ''}>
    {#snippet corner()}<div class="privacy"><PrivacyLink /></div>{/snippet}

    <form id={FORM} onsubmit={askForCode}>
      <Stage at={560}>
        <Figures
          size={layout.isTurned ? 230 : layout.isStacked ? 400 : 500}
          figures={[{ glyph: initialOf(identity.name), look: 'dashed' }]}
        />
        {#snippet under()}
          <span class="who"><b>{identity.name || text.you}</b>{text.noAccountYet}</span>
          {#if byEmail && layout.name === 'wide'}<p>{text.codeByEmail}</p>{/if}
        {/snippet}
      </Stage>
      {#if byEmail}
        <div class="email">
          <label for="email">{text.askEmail}</label>
          <Field
            id="email"
            large={layout.name === 'wide'}
            type="email"
            placeholder={text.yourEmail}
            autocomplete="email"
            autocapitalize="off"
            focused
            required
            bind:value={email}
          />
        </div>
      {/if}
    </form>

    {#snippet actions()}
      {#each providers as way (way)}
        <Pill disabled={isBusy} onclick={() => enterWith(way)}>{text.enterWith(way)}</Pill>
      {/each}
      {#if byEmail}
        <Pill main form={FORM} type="submit" disabled={isBusy || !email.includes('@')}>
          {text.sendCode}
        </Pill>
      {/if}
    {/snippet}
  </Page>
{/if}

<style>
  .privacy {
    align-self: center;
    margin-right: calc(14 * var(--u));
  }

  .who {
    line-height: 1.4;
  }

  b {
    display: block;
    color: var(--ink);
    font-size: max(17px, calc(28 * var(--u)));
    font-weight: 600;
    line-height: 1.25;
  }

  p {
    position: absolute;
    left: calc(396 * var(--u));
    margin: 0;
  }

  label {
    position: absolute;
    top: calc(372 * var(--u));
    left: calc(452 * var(--u));
    color: var(--soft);
    font-size: max(16px, calc(25 * var(--u)));
  }

  .email > :global(input) {
    position: absolute;
    right: calc(56 * var(--u));
    bottom: calc(340 * var(--u));
    left: calc(446 * var(--u));
    width: auto;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    form {
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: center;
      min-height: 0;
    }

    .who {
      flex: 1;
      text-align: center;
    }

    b {
      font-size: calc(19 * var(--u));
    }

    label,
    .email > :global(input) {
      position: static;
    }

    label {
      display: block;
      margin: calc(14 * var(--u)) 0 calc(8 * var(--u)) calc(4 * var(--u));
      font-size: max(14px, calc(17 * var(--u)));
    }

    .email > :global(input) {
      width: 100%;
    }
  }

  :global([data-layout~='turned']) {
    form {
      flex-direction: row;
      align-items: center;
      gap: calc(28 * var(--u));
    }

    form > :global(.stage) {
      flex: none;
      width: calc(190 * var(--u));
    }

    .email {
      flex: 1;
    }
  }
</style>
