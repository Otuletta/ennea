<script lang="ts">
  import { account } from '../../account/account.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import { pathOf, router } from '../../navigation/router.svelte';
  import { identity } from '../../room/identity.svelte';
  import { text } from '../../text';
  import ChooseName from './ChooseName.svelte';
  import Profile from './Profile.svelte';
  import SignIn from './SignIn.svelte';

  const wasRefused = new URLSearchParams(location.search).has('error');
  if (location.search) history.replaceState(null, '', location.pathname);

  $effect(() => {
    if (account.status === 'ready' && !account.isOffered) router.replace({ screen: 'home' });
  });

  let wasUnnamed = $state(false);
  let isRenaming = $state(false);

  const path = $derived(pathOf({ screen: 'account' }));
  const isPassing = $derived(account.profile !== null && router.hasReturn);
  const isUnnamed = $derived(account.profile !== null && !account.profile.isNamed);

  $effect.pre(() => {
    if (isUnnamed) wasUnnamed = true;
  });

  $effect(() => {
    if (account.profile?.isNamed) router.comeBack();
  });

  $effect(() => () => router.forgetReturn());
</script>

{#if account.profile && (isUnnamed || (isPassing && wasUnnamed))}
  <ChooseName suggestion={identity.name || account.profile.name} />
{:else if account.profile && isRenaming}
  <ChooseName
    title={text.changeName}
    suggestion={account.profile.name}
    onclose={() => (isRenaming = false)}
  />
{:else if account.profile && !isPassing}
  <Profile profile={account.profile} onrename={() => (isRenaming = true)} />
{:else if account.isOffered}
  <SignIn back={path} {wasRefused} />
{:else if account.status === 'failed'}
  <Page title={text.account} detail={text.notOpened} isAlert>
    {#snippet actions()}
      <Pill main icon="replay" onclick={() => account.load()}>{text.tryAgain}</Pill>
    {/snippet}
  </Page>
{:else}
  <Page title={text.account} detail={text.openingAccount} />
{/if}
