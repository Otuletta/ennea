<script lang="ts">
  import { account } from './account/account.svelte';
  import InvitationNotice from './components/InvitationNotice.svelte';
  import { friends } from './friends/friends.svelte';
  import Horizon from './layout/Horizon.svelte';
  import { layout } from './layout/layout.svelte';
  import { router } from './navigation/router.svelte';
  import AccountScreen from './screens/account/AccountScreen.svelte';
  import Home from './screens/home/Home.svelte';
  import RoomScreen from './screens/room/RoomScreen.svelte';
  import SoloScreen from './screens/solo/SoloScreen.svelte';
  import Together from './screens/together/Together.svelte';

  const route = $derived(router.current);
  const room = $derived(route.screen === 'room' ? route.code : null);
  const isMember = $derived(account.profile !== null);

  $effect.pre(() => {
    document.documentElement.dataset.layout = layout.name;
  });

  $effect(() => {
    if (isMember) return friends.follow(room);
    friends.forget();
  });
</script>

<svelte:window onpopstate={() => router.sync()} />

{#if route.screen === 'solo'}
  <SoloScreen />
{:else if route.screen === 'room'}
  {#key route.code}<RoomScreen code={route.code} />{/key}
{:else if route.screen === 'friends' || route.screen === 'world'}
  <Together company={route.screen} number={route.screen === 'friends' ? route.number : undefined} />
{:else if route.screen === 'account'}
  <AccountScreen />
{:else}
  <Home />
{/if}

{#if friends.invitation && !room}
  {#key friends.invitation.room}<InvitationNotice invitation={friends.invitation} />{/key}
{/if}

{#if layout.isPhone}<Horizon />{/if}
