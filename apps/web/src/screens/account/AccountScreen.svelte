<script lang="ts">
  import { account } from '../../account/account.svelte';
  import Actions from '../../components/Actions.svelte';
  import Pill from '../../components/Pill.svelte';
  import { pathOf, router } from '../../navigation/router.svelte';
  import { text } from '../../text/es';
  import Entrance from './Entrance.svelte';
  import Profile from './Profile.svelte';
  import SignIn from './SignIn.svelte';

  const PATH = pathOf({ screen: 'account' });

  const wasRefused = new URLSearchParams(location.search).has('error');
  if (location.search) history.replaceState(null, '', PATH);

  $effect(() => {
    if (account.status === 'ready' && !account.isOffered) router.replace({ screen: 'home' });
  });

  const isPassing = $derived(account.profile !== null && router.hasReturn);

  $effect(() => {
    if (account.profile) router.comeBack();
  });

  $effect(() => () => router.forgetReturn());
</script>

{#if account.profile && !isPassing}
  <Profile profile={account.profile} />
{:else if account.isOffered}
  <SignIn back={PATH} {wasRefused} />
{:else}
  <Entrance>
    {#snippet status()}
      <div role="status">{account.status === 'failed' ? text.notOpened : text.openingAccount}</div>
    {/snippet}
    {#snippet deck()}
      {#if account.status === 'failed'}
        <Actions><Pill large main onclick={() => account.load()}>{text.retry}</Pill></Actions>
      {/if}
    {/snippet}
  </Entrance>
{/if}
