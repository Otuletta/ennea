<script lang="ts">
  import { account } from '../../account/account.svelte';
  import Pill from '../../components/Pill.svelte';
  import Scene from '../../components/Scene.svelte';
  import { land, rise } from '../../components/transitions';
  import { pathOf, router } from '../../navigation/router.svelte';
  import { text } from '../../text/es';
  import AccountCorner from './AccountCorner.svelte';
  import Profile from './Profile.svelte';
  import SignIn from './SignIn.svelte';

  const PATH = pathOf({ screen: 'account' });

  const wasRefused = new URLSearchParams(location.search).has('error');
  if (location.search) history.replaceState(null, '', PATH);

  $effect(() => {
    if (account.status === 'ready' && !account.isOffered) router.replace({ screen: 'home' });
  });
</script>

{#if account.profile}
  <Profile profile={account.profile} />
{:else if account.isOffered}
  <SignIn back={PATH} {wasRefused} />
{:else}
  <Scene>
    {#snippet panel()}{/snippet}
    {#snippet slab()}
      <p role="status" in:rise|global={{ delay: 500 }}>
        {account.status === 'failed' ? text.notOpened : text.openingAccount}
      </p>
    {/snippet}
    {#snippet deck()}
      {#if account.status === 'failed'}
        <div in:land><Pill large main onclick={() => account.load()}>{text.retry}</Pill></div>
      {/if}
    {/snippet}
    {#snippet corner()}<AccountCorner />{/snippet}
  </Scene>
{/if}

<style>
  p {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 0 calc(80 * var(--u));
    font-size: max(15px, calc(22 * var(--u)));
    text-align: center;
    color: var(--soft);
  }
</style>
