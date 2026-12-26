<script lang="ts">
  import type { Snippet } from 'svelte';

  import Board from '../../components/Board.svelte';
  import Clock from '../../components/Clock.svelte';
  import Message from '../../components/Message.svelte';
  import Pill from '../../components/Pill.svelte';
  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import ScoreLine from '../../components/ScoreLine.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import Table from '../../components/Table.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { hasSystemKey, playCommand, runKey } from '../../play/keyboard';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import Loosening from '../../ropes/Loosening.svelte';
  import { clock, text } from '../../text';
  import AutoNotesKey from './AutoNotesKey.svelte';
  import ChatButton from './chat/ChatButton.svelte';
  import Countdown from './Countdown.svelte';
  import Frost from './Frost.svelte';
  import MatchIntro from './MatchIntro.svelte';
  import MatchStatus from './MatchStatus.svelte';
  import MatchTools from './MatchTools.svelte';
  import MateLenses from './MateLenses.svelte';
  import { describeOutcome } from './outcome';
  import Aura from './powers/Aura.svelte';
  import CellMarks from './powers/CellMarks.svelte';
  import Effects from './powers/Effects.svelte';
  import Herald from './powers/Herald.svelte';
  import Veils from './powers/Veils.svelte';
  import DuelRope from './rivals/DuelRope.svelte';
  import Rivals from './rivals/Rivals.svelte';
  import TimeRope from './rivals/TimeRope.svelte';

  const TICK = 100;
  const LAST_SECONDS = 10;

  interface Props {
    room: Room;
    match: Match;
    panel?: Snippet;
    onleave: () => void;
  }

  let { room, match, panel, onleave }: Props = $props();

  const { mode, settings } = $derived(room);
  const { arsenal } = $derived(match);
  const isPlaying = $derived(match.phase === 'playing');
  const isWaiting = $derived(match.phase === 'hidden');
  const verdict = $derived(match.standings && describeOutcome(room, match, match.standings));
  const isEliminated = $derived(match.mine?.eliminated ?? false);
  const isOut = $derived(verdict !== null || isEliminated);
  const left = $derived(match.untilEnd === null ? null : Math.ceil(match.untilEnd / 1000));
  const open = $derived(match.board.filter(({ kind }) => kind !== 'given').length);
  const hasOwnRope = $derived.by(() => {
    if (mode === 'duel') return false;
    return !(layout.isStacked && (mode === 'sprint' || mode === 'conquest'));
  });
  const ropeInBackground = $derived.by(() => {
    if (mode === 'duel') return layout.name === 'wide';
    return mode === 'sprint' && !layout.isStacked;
  });

  $effect(() => {
    const timer = setInterval(() => match.tick(), TICK);
    return () => clearInterval(timer);
  });

  function commandFor(event: KeyboardEvent) {
    if (isPlaying && !hasSystemKey(event)) {
      if (event.code === 'Space' && room.teams.mates.length > 0) return () => match.ping();
      if (event.code === 'KeyP' && arsenal) return () => room.usePower();
    }
    return playCommand(event, match);
  }
</script>

<svelte:window onkeydown={(event) => runKey(event, commandFor(event))} />

{#snippet ownRope()}
  <Loosening
    name={mode === 'coop' ? 'team' : `loosening-${settings.level}`}
    loose={1 - match.remaining / open}
    label={text.remaining(match.remaining)}
  />
{/snippet}

{#snippet behind()}
  {#if mode === 'duel'}<DuelRope {match} />{:else}<TimeRope left={match.timeLeft} />{/if}
{/snippet}

{#snippet bulletin()}<Herald arsenal={arsenal!} />{/snippet}

{#snippet intro()}<MatchIntro {room} {match} />{/snippet}

{#snippet news()}
  {#if verdict}
    <Message title={verdict} body={text.earned(match.score)} delay={300} />
  {:else}
    <Message title={text.eliminated} body={text.keepWatching(match.place, match.ranking.length)}>
      <Pill onclick={onleave}>{text.leaveRoom}</Pill>
    </Message>
  {/if}
{/snippet}

<Table
  exit={{ label: text.leaveRoom, act: onleave }}
  rope={hasOwnRope ? ownRope : undefined}
  backdrop={ropeInBackground ? behind : undefined}
  panel={panel ?? (isWaiting ? intro : undefined)}
  news={arsenal && isPlaying ? bulletin : undefined}
>
  {#snippet corner()}<ChatButton {room} />{/snippet}

  {#snippet time()}
    {#if !isWaiting}
      <Clock
        time={clock(left ?? match.seconds)}
        urgent={isPlaying && left !== null && left <= LAST_SECONDS}
      />
    {/if}
  {/snippet}

  {#snippet score()}
    {#if !isWaiting}
      <ScoreLine score={match.score} counting={!isOut} bare={layout.isStacked} />
    {/if}
  {/snippet}

  {#snippet status()}
    {#if isPlaying}<MatchStatus {room} {match} />{/if}
  {/snippet}

  {#snippet rail()}<Rivals {match} {room} />{/snippet}

  {#snippet board()}
    <Board play={match}>
      {#snippet layer()}
        <MateLenses {match} teams={room.teams} />
        <Sparks sparks={match.sparks} />
      {/snippet}
      {#snippet cover()}
        {#if arsenal && isPlaying}
          <CellMarks {arsenal} />
          <Veils {match} {arsenal} />
        {/if}
      {/snippet}
      {#snippet veil()}<Countdown milliseconds={match.untilStart} />{/snippet}
    </Board>
    <Frost {match} />
    {#if arsenal && isPlaying}<Aura {arsenal} />{/if}
  {/snippet}

  {#snippet low()}
    {#if isOut}
      {@render news()}
    {:else}
      <MatchTools {room} {match} />
      <PlayKeypad play={match} thawed={match.thawed}>
        {#snippet last()}{#if layout.isStacked}<AutoNotesKey {match} />{/if}{/snippet}
      </PlayKeypad>
    {/if}
  {/snippet}
</Table>

{#if arsenal}<Effects {arsenal} {isPlaying} />{/if}
