<script lang="ts">
  import Horizon from './layout/Horizon.svelte';
  import { layout } from './layout/layout.svelte';
  import { router } from './navigation/router.svelte';
  import AccountScreen from './screens/account/AccountScreen.svelte';
  import Home from './screens/home/Home.svelte';
  import RoomScreen from './screens/room/RoomScreen.svelte';
  import SoloScreen from './screens/solo/SoloScreen.svelte';
  import Together from './screens/together/Together.svelte';

  const route = $derived(router.current);

  $effect.pre(() => {
    document.documentElement.dataset.layout = layout.name;
  });
</script>

<svelte:window onpopstate={() => router.sync()} />

{#if route.screen === 'solo'}
  <SoloScreen />
{:else if route.screen === 'room'}
  {#key route.code}<RoomScreen code={route.code} />{/key}
{:else if route.screen === 'friends' || route.screen === 'world'}
  <Together company={route.screen} />
{:else if route.screen === 'account'}
  <AccountScreen />
{:else}
  <Home />
{/if}

{#if layout.isPhone}<Horizon />{/if}
