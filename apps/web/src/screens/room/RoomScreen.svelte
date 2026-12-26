<script lang="ts">
  import { untrack } from 'svelte';

  import type { Recap, Settings } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import NameForm from '../../components/NameForm.svelte';
  import Notice from '../../components/Notice.svelte';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { hasSystemKey, runKey } from '../../play/keyboard';
  import { identity } from '../../room/identity.svelte';
  import type { Match } from '../../room/match.svelte';
  import { search } from '../../room/search.svelte';
  import { Room } from '../../room/room.svelte';
  import { text } from '../../text';
  import { transition } from '../../theme/transition';
  import Bubbles from './chat/Bubbles.svelte';
  import ChatPanel from './chat/ChatPanel.svelte';
  import Gathering from './Gathering.svelte';
  import InvitePanel from './InvitePanel.svelte';
  import LeavePanel from './LeavePanel.svelte';
  import Lobby from './Lobby.svelte';
  import MatchScreen from './MatchScreen.svelte';
  import PeoplePanel from './people/PeoplePanel.svelte';
  import PowersGuide from './powers/PowersGuide.svelte';
  import PowersPanel from './powers/PowersPanel.svelte';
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

  let { code }: { code: string } = $props();

  let room = $state.raw(untrack(() => (identity.name ? new Room(code) : null)));
  let savoured = $state(false);
  let isSearching = $state(false);
  let lobbyView = $state<'invite' | 'guide' | null>(null);
  let isLeaving = $state(false);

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
  const view = $derived.by(() => {
    if (!room || !canTalk) return null;
    if (isLeaving) return 'leave';
    if (room.people.view) return 'people';
    if (room.talk.isOpen) return 'chat';
    if (room.powers && room.match?.arsenal) return 'powers';
    return shown.screen === 'lobby' ? lobbyView : null;
  });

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
      router.go({ screen: 'online' });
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

  function askToLeave() {
    const isAtStake = room?.match?.phase === 'playing' || room?.match?.phase === 'hidden';
    if (isAtStake) isLeaving = true;
    else leave();
  }

  function leave() {
    room?.leave();
    router.go({ screen: 'online' });
  }
</script>

<svelte:window onkeydown={openChat} />

{#snippet panel()}
  {#if room && view === 'leave'}
    <LeavePanel onleave={leave} onclose={() => (isLeaving = false)} />
  {:else if room && view === 'people'}
    <PeoplePanel {room} />
  {:else if room && view === 'chat'}
    <ChatPanel {room} />
  {:else if room && view === 'powers'}
    <PowersPanel {room} arsenal={room.match!.arsenal!} />
  {:else if view === 'invite'}
    <InvitePanel {code} onclose={() => (lobbyView = null)} />
  {:else if room && view === 'guide'}
    <PowersGuide isRescue={room.mode === 'coop'} onclose={() => (lobbyView = null)} />
  {/if}
{/snippet}

{const inPlace = $derived(view && layout.name === 'wide' ? panel : undefined)}

{#if shown.screen === 'name' || !room}
  <NameForm title={search.settingsOf(code) ? text.findMatch : text.invited(code)} onenter={enter} />
{:else if shown.screen === 'lobby'}
  <Lobby
    {room}
    panel={inPlace}
    oninvite={() => (lobbyView = 'invite')}
    onpowers={() => (lobbyView = 'guide')}
    onleave={leave}
  />
{:else if shown.screen === 'gathering'}
  <Gathering {room} onleave={leave} />
{:else if shown.screen === 'match'}
  <MatchScreen {room} match={shown.match} panel={inPlace} onleave={askToLeave} />
{:else if shown.screen === 'results'}
  <Results
    {room}
    match={shown.match}
    recap={shown.recap}
    panel={inPlace}
    onleave={leave}
    onsearch={searchFor}
  />
{:else}
  <Notice {...notice} retry={canReturn ? { label: text.enter, act: open } : undefined} />
{/if}

{#if view && !inPlace}{@render panel()}{/if}

{#if room && canTalk}
  <Bubbles {room} isInMatch={shown.screen === 'match'} />
{/if}

{#if room && !room.isOnline && !room.end && shown.screen !== 'connecting'}
  <div class="offline" role="status" transition:rise={{ delay: 600 }}>{text.reconnecting}</div>
{/if}

<style>
  .offline {
    position: fixed;
    z-index: 3;
    top: calc(14 * var(--u));
    left: 50%;
    padding: calc(8 * var(--u)) calc(24 * var(--u));
    border-radius: 999px;
    background: var(--fill);
    color: var(--on);
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.35;
    white-space: nowrap;
    translate: -50%;
  }

  :global([data-layout='tall']) .offline {
    top: calc(var(--top) + 4 * var(--u));
  }

  :global([data-layout~='upright']) .offline {
    top: calc(var(--top) + 4 * var(--u));
    padding: calc(9 * var(--u)) calc(18 * var(--u));
    font-size: max(14px, calc(15.5 * var(--u)));
  }

  :global([data-layout~='turned']) .offline {
    top: calc(6 * var(--u));
    padding: calc(5 * var(--u)) calc(16 * var(--u));
    font-size: max(13px, calc(14 * var(--u)));
  }
</style>
