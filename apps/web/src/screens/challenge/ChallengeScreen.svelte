<script lang="ts">
  import { untrack } from 'svelte';

  import { account } from '../../account/account.svelte';
  import { Challenge } from '../../challenge/challenge.svelte';
  import NameForm from '../../components/NameForm.svelte';
  import Notice from '../../components/Notice.svelte';
  import Pill from '../../components/Pill.svelte';
  import { identity } from '../../room/identity.svelte';
  import { challengeText } from '../../text/challenge';
  import { transition } from '../../theme/transition';
  import SoloScreen from '../solo/SoloScreen.svelte';
  import Standings from './Standings.svelte';

  let { code }: { code: string } = $props();

  const challenge = untrack(() => new Challenge(code));

  let shown = $state<'standings' | 'name' | 'game'>('standings');

  $effect(() => void untrack(() => challenge.load()));

  function lookAgain() {
    if (!document.hidden && shown === 'standings') void challenge.load();
  }

  function show(next: typeof shown) {
    transition('screen', () => (shown = next));
  }

  function accept() {
    if (!identity.name) return show('name');
    challenge.play();
    show('game');
  }

  function enter(name: string) {
    account.rename(name);
    accept();
  }

  function seeStandings() {
    show('standings');
    void challenge.load();
  }
</script>

<svelte:document onvisibilitychange={lookAgain} />

{#if shown === 'game' && challenge.game}
  <SoloScreen game={challenge.game}>
    {#snippet onward()}
      <Pill large main onclick={seeStandings}>{challengeText.seeStandings}</Pill>
    {/snippet}
  </SoloScreen>
{:else if shown === 'name'}
  <NameForm title={challengeText.against(challenge.view!.host)} onenter={enter} />
{:else if challenge.view}
  <Standings {challenge} view={challenge.view} onaccept={accept} />
{:else if challenge.state === 'loading'}
  <Notice body={challengeText.opening} />
{:else if challenge.state === 'missing'}
  <Notice {...challengeText.missing} />
{:else}
  <Notice
    {...challengeText.failed}
    retry={{ label: challengeText.tryAgain, act: () => void challenge.load() }}
  />
{/if}
