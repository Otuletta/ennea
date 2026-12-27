<script lang="ts">
  import { account } from './account/account.svelte';
  import FigureInks from './components/FigureInks.svelte';
  import InvitationNotice from './components/InvitationNotice.svelte';
  import { friends } from './friends/friends.svelte';
  import Horizon from './layout/Horizon.svelte';
  import { layout } from './layout/layout.svelte';
  import { router } from './navigation/router.svelte';
  import AccountScreen from './screens/account/AccountScreen.svelte';
  import ChallengeScreen from './screens/challenge/ChallengeScreen.svelte';
  import RecordedScreen from './screens/challenge/RecordedScreen.svelte';
  import CalendarScreen from './screens/daily/CalendarScreen.svelte';
  import DailyScreen from './screens/daily/DailyScreen.svelte';
  import Friends from './screens/friends/Friends.svelte';
  import Home from './screens/home/Home.svelte';
  import Online from './screens/online/Online.svelte';
  import Privacy from './screens/privacy/Privacy.svelte';
  import CourseScreen from './screens/lessons/CourseScreen.svelte';
  import LessonScreen from './screens/lessons/LessonScreen.svelte';
  import RoomScreen from './screens/room/RoomScreen.svelte';
  import Records from './screens/records/Records.svelte';
  import RulesScreen from './screens/rules/RulesScreen.svelte';
  import Settings from './screens/settings/Settings.svelte';
  import SoloScreen from './screens/solo/SoloScreen.svelte';
  import { currentGame } from './solo/current-game.svelte';
  import { text } from './text';
  import { language } from './text/language.svelte';

  const route = $derived(router.current);
  const room = $derived(route.screen === 'room' ? route.code : null);
  const isMember = $derived(account.profile !== null);

  $effect.pre(() => {
    document.documentElement.dataset.layout = layout.name;
  });

  $effect.pre(() => {
    document.documentElement.lang = language.current;
  });

  $effect(() => {
    document.title = route.screen === 'privacy' ? `${text.privacy} · ${text.title}` : text.title;
    document.querySelector('meta[name=description]')?.setAttribute('content', text.description);
  });

  $effect(() => router.translate());

  $effect(() => {
    if (isMember) return friends.follow(room);
    friends.forget();
  });
</script>

<svelte:window onpopstate={() => router.sync()} />

<FigureInks />

{#if route.screen === 'solo'}
  <SoloScreen game={currentGame()} />
{:else if route.screen === 'daily'}
  {#key route.day}<DailyScreen day={route.day} />{/key}
{:else if route.screen === 'calendar'}
  <CalendarScreen />
{:else if route.screen === 'course'}
  <CourseScreen />
{:else if route.screen === 'rules'}
  <RulesScreen />
{:else if route.screen === 'lesson'}
  {#key route.stage}<LessonScreen stage={route.stage} />{/key}
{:else if route.screen === 'room'}
  {#key route.code}<RoomScreen code={route.code} />{/key}
{:else if route.screen === 'challenge'}
  {#key route.code}<ChallengeScreen code={route.code} />{/key}
{:else if route.screen === 'recorded'}
  <RecordedScreen />
{:else if route.screen === 'online' || route.screen === 'search'}
  <Online />
{:else if route.screen === 'friends'}
  <Friends number={route.number} />
{:else if route.screen === 'records'}
  <Records />
{:else if route.screen === 'settings'}
  <Settings />
{:else if route.screen === 'account'}
  <AccountScreen />
{:else if route.screen === 'privacy'}
  <Privacy />
{:else}
  <Home />
{/if}

{#if friends.invitation && !room}
  {#key friends.invitation.room}<InvitationNotice invitation={friends.invitation} />{/key}
{/if}

{#if layout.isPhone}<Horizon />{/if}
