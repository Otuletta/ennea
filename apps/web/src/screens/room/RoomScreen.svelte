<script lang="ts">
  import { untrack } from 'svelte';

  import type { Recap } from '@sudoku/model';

  import { rise } from '../../components/transitions';
  import { router } from '../../navigation/router.svelte';
  import { identity } from '../../room/identity.svelte';
  import type { Match } from '../../room/match.svelte';
  import { Room } from '../../room/room.svelte';
  import { text } from '../../text/es';
  import { transition } from '../../theme/transition';
  import Lobby from './Lobby.svelte';
  import MatchScreen from './MatchScreen.svelte';
  import NameForm from './NameForm.svelte';
  import Notice from './Notice.svelte';
  import Results from './Results.svelte';

  type Shown =
    | { screen: 'name' }
    | { screen: 'connecting' }
    | { screen: 'end' }
    | { screen: 'lobby' }
    | { screen: 'match'; match: Match }
    | { screen: 'results'; match: Match; recap: Recap };

  const SAVOUR = 2_400;

  let { code }: { code: string } = $props();

  let room = $state.raw(untrack(() => (identity.name ? new Room(code) : null)));
  let savoured = $state(false);

  const next: Shown = $derived.by(() => {
    if (!room) return { screen: 'name' };
    if (room.end) return { screen: 'end' };
    if (room.stage === 'lobby') return { screen: 'lobby' };
    if (!room.match) return { screen: 'connecting' };
    const { match, recap } = room;
    if (recap && (savoured || !match.sawFinish)) return { screen: 'results', match, recap };
    return { screen: 'match', match };
  });
  let shown = $state.raw<Shown>(untrack(() => next));

  $effect(() => {
    const upcoming = next;
    if (upcoming.screen === untrack(() => shown.screen)) shown = upcoming;
    else transition('screen', () => (shown = upcoming));
  });

  $effect(() => {
    savoured = false;
    if (!room?.match?.standings) return;
    const timer = setTimeout(() => (savoured = true), SAVOUR);
    return () => clearTimeout(timer);
  });

  $effect(() => {
    const open = room;
    return () => open?.close();
  });

  function enter(name: string) {
    identity.name = name;
    room = new Room(code);
  }

  function leave() {
    room?.leave();
    router.go({ screen: 'home' });
  }
</script>

{#if shown.screen === 'name' || !room}
  <NameForm {code} onenter={enter} />
{:else if shown.screen === 'lobby'}
  <Lobby {room} onleave={leave} />
{:else if shown.screen === 'match'}
  <MatchScreen {room} match={shown.match} onleave={leave} />
{:else if shown.screen === 'results'}
  <Results {room} match={shown.match} recap={shown.recap} onleave={leave} />
{:else}
  <Notice end={shown.screen === 'end' ? room.end : null} onretry={() => (room = new Room(code))} />
{/if}

{#if room && !room.isOnline && !room.end && shown.screen !== 'connecting'}
  <div class="offline" role="status" transition:rise={{ delay: 600 }}>{text.reconnecting}</div>
{/if}

<style>
  .offline {
    position: fixed;
    z-index: 3;
    top: calc(12 * var(--u));
    left: 50%;
    translate: -50%;
    padding: calc(8 * var(--u)) calc(20 * var(--u));
    border-radius: calc(24 * var(--u));
    background: var(--amber);
    color: var(--amber-ink);
    font-size: max(13px, calc(17 * var(--u)));
    font-weight: 600;
  }
</style>
