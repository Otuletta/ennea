<script lang="ts">
  import Actions from '../../components/Actions.svelte';
  import Board from '../../components/Board.svelte';
  import Dock from '../../components/Dock.svelte';
  import Message from '../../components/Message.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ScoreLine from '../../components/ScoreLine.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import ToolButton from '../../components/ToolButton.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { SHORTCUTS, hasSystemKey, playCommand, runKey } from '../../play/keyboard';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { TRAITS } from '../../room/modes';
  import { LEVELS, MODES, clock, text } from '../../text/es';
  import ChatButton from './chat/ChatButton.svelte';
  import { chatEntry } from './chat/entry';
  import { describeOutcome } from './outcome';
  import BlockWashes from './BlockWashes.svelte';
  import Countdown from './Countdown.svelte';
  import Frost from './Frost.svelte';
  import Frozen from './Frozen.svelte';
  import MateLenses from './MateLenses.svelte';
  import PeopleButton from './people/PeopleButton.svelte';
  import Aura from './powers/Aura.svelte';
  import CellMarks from './powers/CellMarks.svelte';
  import DeckList from './powers/DeckList.svelte';
  import Effects from './powers/Effects.svelte';
  import Herald from './powers/Herald.svelte';
  import PowerSlot from './powers/PowerSlot.svelte';
  import PowersPanel from './powers/PowersPanel.svelte';
  import StatusLine from './powers/StatusLine.svelte';
  import Veils from './powers/Veils.svelte';
  import Rivals from './Rivals.svelte';
  import Thaw from './Thaw.svelte';

  const TICK = 100;
  const ROOM = 212;
  const LAST_SECONDS = 10;

  interface Props {
    room: Room;
    match: Match;
    onleave: () => void;
  }

  let { room, match, onleave }: Props = $props();

  const isPlaying = $derived(match.phase === 'playing');
  const arsenal = $derived(match.arsenal);
  const hasMates = $derived(room.teams.mates.length > 0);
  const verdict = $derived(match.standings && describeOutcome(room, match, match.standings));
  const isEliminated = $derived(match.mine?.eliminated ?? false);
  const left = $derived(match.untilEnd === null ? null : Math.ceil(match.untilEnd / 1000));
  const isOut = $derived(verdict !== null || isEliminated);
  const chat = $derived(chatEntry(room));
  const standing = $derived.by(() => {
    if (room.mode === 'duel') return text.lead(match.lead);
    if (room.mode === 'lines')
      return text.blocks(match.blockCounts.get(match.mine?.team ?? -1) ?? 0);
    return null;
  });

  $effect(() => {
    const timer = setInterval(() => match.tick(), TICK);
    return () => clearInterval(timer);
  });

  function commandFor(event: KeyboardEvent) {
    if (isPlaying && !hasSystemKey(event)) {
      if (event.code === 'Space' && hasMates) return () => match.ping();
      if (event.code === 'KeyP' && arsenal) return () => room.usePower();
    }
    return playCommand(event, match);
  }
</script>

<svelte:window onkeydown={(event) => runKey(event, commandFor(event))} />

{#snippet points()}<ScoreLine score={match.score} counting={!isOut} />{/snippet}

{#snippet news()}
  {#if verdict}
    <Message title={verdict} body={text.earned(match.score)} delay={300} large />
  {:else if isEliminated}
    <Message title={text.eliminated} body={text.keepWatching(match.place, match.ranking.length)} />
  {/if}
{/snippet}

{#snippet deckList()}
  <DeckList deck={arsenal!.deck} isRescue={room.mode === 'coop'} />
{/snippet}

<Scene under={ROOM} gathered>
  {#snippet panel()}
    <Panel
      hero={clock(left ?? match.seconds)}
      heroRole="timer"
      size="small"
      urgent={isPlaying && left !== null && left <= LAST_SECONDS}
    >
      {#snippet label()}{MODES[room.mode]}, {LEVELS[room.settings.level].toLowerCase()}{/snippet}
      {#if !layout.isPhone}{@render points()}{/if}
      {#if isOut && !layout.isPhone}{@render news()}{/if}
      {#snippet beside()}
        {#if layout.isPhone}{@render points()}{/if}
        {#if !isOut}
          <div class={['lines', { roomy: arsenal }]}>
            {#if arsenal && isPlaying}<StatusLine {arsenal} />{/if}
            {#if standing}<div class="standing">{standing}</div>{/if}
            {#if match.untilCut !== null && isPlaying}
              <div class={['standing', { danger: match.isInDanger }]}>
                {match.isInDanger
                  ? text.inDanger
                  : text.position(match.place, match.ranking.length)}
              </div>
              <div role="timer">{text.cutIn(clock(Math.ceil(match.untilCut / 1000)))}</div>
            {:else if TRAITS[room.mode].hasRivals && room.mode !== 'duel' && isPlaying}
              <div>{text.position(match.place, match.ranking.length)}</div>
            {/if}
            <div>{text.remaining(match.remaining)}</div>
          </div>
          {#if arsenal && !layout.isPhone}
            <PowerSlot {arsenal} disabled={!isPlaying} onuse={() => room.usePower()} />
          {/if}
        {/if}
      {/snippet}
    </Panel>
  {/snippet}

  {#snippet strip()}<Rivals {match} {room} />{/snippet}

  {#snippet slab()}
    <Board play={match}>
      {#snippet layer()}
        <BlockWashes {match} teams={room.teams} />
        <MateLenses {match} teams={room.teams} />
        <Sparks sparks={match.sparks} />
      {/snippet}
      {#snippet cover()}
        {#if arsenal && isPlaying}
          <CellMarks {arsenal} />
          <Veils {match} {arsenal} />
        {/if}
      {/snippet}
      {#snippet veil()}
        <Countdown milliseconds={match.untilStart} children={arsenal ? deckList : undefined} />
      {/snippet}
    </Board>
    <Frost milliseconds={match.frozenFor} />
    {#if arsenal && isPlaying}<Aura {arsenal} /><Herald {match} {arsenal} />{/if}
  {/snippet}

  {#snippet deck()}
    {#if !layout.isPhone}
      <Dock play={match}><Thaw milliseconds={match.frozenFor} thawed={match.thawed} /></Dock>
    {:else if !isOut}
      <PlayKeypad play={match} thawed={match.thawed} />
    {:else if !verdict}
      <Actions><Pill large onclick={onleave}>{text.leaveRoom}</Pill></Actions>
    {/if}
  {/snippet}

  {#snippet side()}
    {#if layout.isPhone && isOut}
      <div class="news" role="status">{@render news()}</div>
    {:else if layout.isPhone && match.frozenFor > 0}
      <Frozen milliseconds={match.frozenFor} />
    {:else}
      <div class="tools" role="toolbar" aria-label={text.tools}>
        {#if hasMates}
          <ToolButton
            stacked
            icon="ping"
            shortcut={SHORTCUTS.ping}
            label={text.ping}
            disabled={!isPlaying}
            onclick={() => match.ping()}
          />
        {/if}
        <ToolButton
          stacked
          icon="notes"
          shortcut={SHORTCUTS.notes}
          title={text.notesTip}
          label={text.notes}
          pressed={match.noting}
          disabled={!isPlaying}
          onclick={() => match.toggleNoting()}
        />
        <ToolButton
          stacked
          icon="autoNotes"
          shortcut={SHORTCUTS.autoNotes}
          title={text.autoNotesTip}
          label={layout.isTurned ? text.autoNotesShort : text.autoNotes}
          disabled={!isPlaying || !match.hasBlanks}
          onclick={() => match.fillNotes()}
        />
        {#if arsenal && layout.isPhone}
          <PowerSlot {arsenal} disabled={!isPlaying} onuse={() => room.usePower()} />
        {/if}
        {#if layout.isUpright}
          <ToolButton
            icon={chat.icon}
            label={chat.name}
            title={chat.label}
            badge={room.talk.unread}
            onclick={() => room.toggleTalk()}
          />
        {/if}
      </div>
    {/if}
  {/snippet}

  {#snippet corner()}
    {#if !layout.isUpright || isOut}<ChatButton {room} />{/if}
    <PeopleButton {room} />
    <RoundButton icon="leave" label={text.leaveRoom} onclick={onleave} />
    {#if !layout.isPhone}<ThemeButton />{/if}
  {/snippet}
</Scene>

{#if arsenal}
  <Effects {arsenal} {isPlaying} />
  {#if room.powers}<PowersPanel {room} {arsenal} />{/if}
{/if}

<style>
  .standing {
    font-size: max(18px, calc(28 * var(--u)));
    font-weight: 500;
    color: var(--ink);
  }

  .danger {
    color: var(--amber);
  }

  .tools {
    display: flex;
    flex: none;
    align-items: center;
    gap: calc(6 * var(--u));
    height: calc(78 * var(--u));
  }

  :global([data-layout='tall']) {
    .tools {
      height: auto;
      gap: 0;
    }
  }

  :global([data-layout~='phone']) {
    .lines > :nth-child(n + 3) {
      display: none;
    }

    .roomy {
      min-height: 2lh;
    }

    .standing {
      font-size: inherit;
      font-weight: 600;
    }

    .tools {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      grid-auto-rows: minmax(0, 1fr);
    }

    .news {
      align-self: start;
    }
  }

  :global([data-layout~='upright']) .tools {
    align-self: center;
    width: calc(100% - 3 * var(--key) - 10 * var(--u));
    height: calc(3 * var(--key));

    > :global(:last-child:nth-child(odd)) {
      grid-column: span 2;
    }
  }

  :global([data-layout~='turned']) .tools {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: 0;
    height: max(76px, calc(100 * var(--u)));
  }

  @media (max-width: 700px) {
    :global([data-layout~='turned'] main:has(.tools > :nth-child(4))) {
      --tools: 140px;
    }

    :global([data-layout~='turned']) .tools:has(> :global(:nth-child(4))) {
      grid: repeat(2, minmax(0, 1fr)) / repeat(2, 1fr);
      height: 132px;
    }
  }
</style>
