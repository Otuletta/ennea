<script lang="ts">
  import { untrack } from 'svelte';

  import { account } from '../../account/account.svelte';
  import { Challenge } from '../../challenge/challenge.svelte';
  import NameForm from '../../components/NameForm.svelte';
  import Notice from '../../components/Notice.svelte';
  import Pill from '../../components/Pill.svelte';
  import { identity } from '../../room/identity.svelte';
  import { challengeText } from '../../text';
  import { transition } from '../../theme/transition';
  import SoloScreen from '../solo/SoloScreen.svelte';
  import Offer from './Offer.svelte';
  import Standings from './Standings.svelte';

  let { code }: { code: string } = $props();

  const challenge = untrack(() => new Challenge(code));

  let shown = $state<'offer' | 'standings' | 'name' | 'game'>('offer');

  const isOffer = $derived.by(() => {
    if (shown !== 'offer') return false;
    return !challenge.isOver || (challenge.own !== null && challenge.view!.runs.length === 1);
  });

  $effect(() => void untrack(() => challenge.load()));

  function lookAgain() {
    if (!document.hidden && (shown === 'offer' || shown === 'standings')) void challenge.load();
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
      <Pill main onclick={seeStandings}>{challengeText.seeStandings}</Pill>
    {/snippet}
  </SoloScreen>
{:else if shown === 'name'}
  <NameForm title={challengeText.against(challenge.view!.host)} onenter={enter} />
{:else if challenge.view}
  {#if isOffer}
    <Offer {challenge} view={challenge.view} onaccept={accept} onlook={() => show('standings')} />
  {:else}
    <Standings {challenge} view={challenge.view} onaccept={accept} onback={() => show('offer')} />
  {/if}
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
