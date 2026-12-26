<script lang="ts">
  import { untrack } from 'svelte';

  import type { Recap, Settings } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import NameForm from '../../components/NameForm.svelte';
  import Notice from '../../components/Notice.svelte';
  import { rise } from '../../components/transitions';
  import { router } from '../../navigation/router.svelte';
  import { hasSystemKey, runKey } from '../../play/keyboard';
  import { identity } from '../../room/identity.svelte';
  import type { Match } from '../../room/match.svelte';
  import { search } from '../../room/search.svelte';
  import { Room } from '../../room/room.svelte';
  import { text } from '../../text/es';
  import { transition } from '../../theme/transition';
  import Bubbles from './chat/Bubbles.svelte';
  import ChatPanel from './chat/ChatPanel.svelte';
  import Gathering from './Gathering.svelte';
  import Lobby from './Lobby.svelte';
  import MatchScreen from './MatchScreen.svelte';
  import PeoplePanel from './people/PeoplePanel.svelte';
  import Results from './Results.svelte';

  type Shown =
    | { screen: 'name' }
    | { screen: 'connecting' }
    | { screen: 'end' }
    | { screen: 'lobby' }
    | { screen: 'gathering' }
    | { screen: 'match'; match: Match }
    | { screen: 'results'; match: Match; recap: Recap };

  const SAVOUR = 2_400;
  const TALKATIVE = new Set<Shown['screen']>(['lobby', 'match', 'results']);
  const POPULATED = new Set<Shown['screen']>([...TALKATIVE, 'gathering']);

  let { code }: { code: string } = $props();

  let room = $state.raw(untrack(() => (identity.name ? new Room(code) : null)));
  let savoured = $state(false);
  let isSearching = $state(false);

  const finished = $derived(room?.match?.standings ? room.match : null);
  const next: Shown = $derived.by(() => {
    if (!room) return { screen: 'name' };
    if (isSearching) return { screen: 'connecting' };
    if (room.end) return { screen: 'end' };
    if (room.stage === 'lobby') {
      return { screen: room.access === 'world' ? 'gathering' : 'lobby' };
    }
    if (!room.match) return { screen: 'connecting' };
    const { match, recap } = room;
    if (recap && (savoured || !match.sawFinish)) return { screen: 'results', match, recap };
    return { screen: 'match', match };
  });
  let shown = $state.raw<Shown>(untrack(() => next));

  const notice = $derived(room?.end ? text.ends[room.end] : { body: text.connecting });
  const canReturn = $derived(room?.end !== 'missing' && room?.end !== 'kicked');
  const canTalk = $derived(TALKATIVE.has(shown.screen));

  $effect(() => {
    const upcoming = next;
    if (upcoming.screen === untrack(() => shown.screen)) shown = upcoming;
    else transition('screen', () => (shown = upcoming));
  });

  $effect(() => {
    savoured = false;
    if (!finished) return;
    const timer = setTimeout(() => (savoured = true), SAVOUR);
    return () => clearTimeout(timer);
  });

  $effect(() => {
    const open = room;
    return () => open?.close();
  });

  $effect(() => {
    const cameLate = room?.end === 'full' || room?.end === 'started';
    const settings = search.settingsOf(code);
    if (cameLate && settings) untrack(() => searchFor(settings));
  });

  async function searchFor(settings: Settings) {
    if (!room || isSearching) return;
    isSearching = true;
    if (!room.end) room.leave();
    try {
      const found = await search.find(settings);
      if (found === code) room = new Room(code);
      else router.replace({ screen: 'room', code: found });
    } catch {
      router.go({ screen: 'search' });
    } finally {
      isSearching = false;
    }
  }

  function open() {
    room = new Room(code);
  }

  function enter(name: string) {
    account.rename(name);
    open();
  }

  function openChat(event: KeyboardEvent) {
    if (!room || !canTalk || room.talk.isOpen) return;
    if (event.code === 'KeyC' && !hasSystemKey(event)) runKey(event, () => room?.toggleTalk());
  }

  function leave() {
    const origin = room?.access === 'world' ? 'search' : 'online';
    room?.leave();
    router.go({ screen: origin });
  }
</script>

<svelte:window onkeydown={openChat} />

{#if shown.screen === 'name' || !room}
  <NameForm title={search.settingsOf(code) ? text.findMatch : text.invited(code)} onenter={enter} />
{:else if shown.screen === 'lobby'}
  <Lobby {room} onleave={leave} />
{:else if shown.screen === 'gathering'}
  <Gathering {room} onleave={leave} />
{:else if shown.screen === 'match'}
  <MatchScreen {room} match={shown.match} onleave={leave} />
{:else if shown.screen === 'results'}
  <Results {room} match={shown.match} recap={shown.recap} onleave={leave} onsearch={searchFor} />
{:else}
  <Notice {...notice} retry={canReturn ? { label: text.enter, act: open } : undefined} />
{/if}

{#if room?.people.view && POPULATED.has(shown.screen)}<PeoplePanel {room} />{/if}

{#if room && canTalk}
  <Bubbles {room} />
  {#if room.talk.isOpen}<ChatPanel {room} />{/if}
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

  :global([data-layout~='upright']) .offline {
    top: calc(env(safe-area-inset-top) + 122 * var(--u));
    right: calc(15 * var(--u));
    left: calc(15 * var(--u));
    display: grid;
    place-items: center;
    height: calc(58 * var(--u));
    padding: 0;
    border-radius: calc(29 * var(--u));
    font-size: max(14px, calc(21 * var(--u)));
    translate: none;
  }

  @media (max-height: 700px) {
    :global([data-layout~='upright']) .offline {
      top: calc(env(safe-area-inset-top) + 66 * var(--u));
    }
  }

  :global([data-layout~='turned']) .offline {
    top: auto;
    bottom: var(--bottom);
    left: var(--left);
    max-width: calc((100vw - 500 * var(--u)) / 2);
    padding: calc(10 * var(--u)) calc(16 * var(--u));
    text-align: center;
    text-wrap: balance;
    line-height: 1.25;
    translate: none;
  }
</style>
