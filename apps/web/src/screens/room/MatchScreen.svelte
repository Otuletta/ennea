<script lang="ts">
  import type { Snippet } from 'svelte';

  import BarButton from '../../components/BarButton.svelte';
  import Board from '../../components/Board.svelte';
  import Clock from '../../components/Clock.svelte';
  import Message from '../../components/Message.svelte';
  import Pill from '../../components/Pill.svelte';
  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import ScoreLine from '../../components/ScoreLine.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import Table from '../../components/Table.svelte';
  import TableTitle from '../../components/TableTitle.svelte';
  import { hasSystemKey, playCommand, runKey } from '../../play/keyboard';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { hearPowers } from '../../sound/powers';
  import { sound } from '../../sound/sound.svelte';
  import { LEVELS, MODES, clock, text } from '../../text';
  import ChatButton from './chat/ChatButton.svelte';
  import Countdown from './Countdown.svelte';
  import Frost from './Frost.svelte';
  import MatchStatus from './MatchStatus.svelte';
  import MatchTools from './MatchTools.svelte';
  import MateLenses from './MateLenses.svelte';
  import { describeOutcome } from './outcome';
  import Aura from './powers/Aura.svelte';
  import CellMarks from './powers/CellMarks.svelte';
  import Effects from './powers/Effects.svelte';
  import Hearth from './powers/Hearth.svelte';
  import Herald from './powers/Herald.svelte';
  import Veils from './powers/Veils.svelte';
  import Rivals from './rivals/Rivals.svelte';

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
  const isDulled = $derived(
    isPlaying && (match.frozenFor > 0 || arsenal?.foggedBlock != null || arsenal?.isDark === true),
  );

  $effect(() => {
    const timer = setInterval(() => match.tick(), TICK);
    return () => clearInterval(timer);
  });

  $effect(() => {
    if (isPlaying) return sound.accompany(() => match.progress);
  });

  $effect(() => {
    sound.veil(isDulled);
    return () => sound.veil(false);
  });

  $effect(() => {
    if (arsenal) return hearPowers(arsenal.cues);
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

{#snippet bulletin()}<Herald arsenal={arsenal!} />{/snippet}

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
  message={isOut ? news : undefined}
  {panel}
  news={arsenal && isPlaying ? bulletin : undefined}
>
  {#snippet corner()}
    <ChatButton {room} />
    <BarButton icon="people" label={text.players} onclick={() => room.togglePeople()} />
    <BarButton icon="leave" label={text.leaveRoom} onclick={onleave} />
  {/snippet}

  {#snippet title()}<TableTitle title={MODES[mode]} detail={LEVELS[settings.level]} />{/snippet}

  {#snippet time()}
    {#if !isWaiting}
      <Clock
        time={clock(left ?? match.seconds)}
        urgent={isPlaying && left !== null && left <= LAST_SECONDS}
      />
    {/if}
  {/snippet}

  {#snippet score()}
    {#if !isWaiting}<ScoreLine score={match.score} counting={!isOut} />{/if}
  {/snippet}

  {#snippet status()}
    {#if isPlaying}<MatchStatus {room} {match} />{/if}
  {/snippet}

  {#snippet rivals()}<Rivals {match} {room} />{/snippet}

  {#snippet board()}
    <Board play={match}>
      {#snippet ground()}
        {#if isPlaying && arsenal?.trouble?.type === 'burn'}<Hearth />{/if}
      {/snippet}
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
    </Board>
    <Frost {match} />
    {#if arsenal && isPlaying}<Aura {arsenal} />{/if}
  {/snippet}

  {#snippet keys()}<PlayKeypad play={match} thawed={match.thawed} />{/snippet}
  {#snippet tools()}<MatchTools {room} {match} />{/snippet}
</Table>

{#if isWaiting}<Countdown {room} {match} beside={panel !== undefined} />{/if}

{#if arsenal}<Effects {arsenal} />{/if}
