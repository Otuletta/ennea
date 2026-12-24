<script lang="ts">
  import { router } from './navigation/router.svelte';
  import AccountScreen from './screens/account/AccountScreen.svelte';
  import Home from './screens/home/Home.svelte';
  import RoomScreen from './screens/room/RoomScreen.svelte';
  import SoloScreen from './screens/solo/SoloScreen.svelte';

  const route = $derived(router.current);
</script>

<svelte:window onpopstate={() => router.sync()} />

{#if route.screen === 'solo'}
  <SoloScreen />
{:else if route.screen === 'room'}
  {#key route.code}<RoomScreen code={route.code} />{/key}
{:else if route.screen === 'account'}
  <AccountScreen />
{:else}
  <Home />
{/if}
