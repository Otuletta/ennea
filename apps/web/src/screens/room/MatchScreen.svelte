<script lang="ts">
  import Board from '../../components/Board.svelte';
  import Dock from '../../components/Dock.svelte';
  import Message from '../../components/Message.svelte';
  import Panel from '../../components/Panel.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import ToolButton from '../../components/ToolButton.svelte';
  import { hasSystemKey, playCommand, runKey } from '../../play/keyboard';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { TRAITS } from '../../room/modes';
  import { LEVELS, MODES, clock, text } from '../../text/es';
  import { describeOutcome } from './outcome';
  import BlockWashes from './BlockWashes.svelte';
  import Countdown from './Countdown.svelte';
  import Frost from './Frost.svelte';
  import MateLenses from './MateLenses.svelte';
  import Rivals from './Rivals.svelte';
  import Sparks from './Sparks.svelte';
  import Thaw from './Thaw.svelte';

  const TICK = 100;

  interface Props {
    room: Room;
    match: Match;
    onleave: () => void;
  }

  let { room, match, onleave }: Props = $props();

  const isPlaying = $derived(match.phase === 'playing');
  const hasMates = $derived(room.teams.mates.length > 0);
  const verdict = $derived(match.standings && describeOutcome(room, match, match.standings));
  const score = $derived.by(() => {
    const points = match.mine?.points ?? 0;
    if (room.mode === 'duel') return text.lead(match.lead);
    if (room.mode === 'lines') return text.blocks(points);
    return room.mode === 'conquest' ? text.points(points) : null;
  });

  $effect(() => {
    const timer = setInterval(() => match.tick(), TICK);
    return () => clearInterval(timer);
  });

  function commandFor(event: KeyboardEvent) {
    const wantsPing = event.code === 'Space' && !hasSystemKey(event) && hasMates && isPlaying;
    return wantsPing ? () => match.ping() : playCommand(event, match);
  }
</script>

<svelte:window onkeydown={(event) => runKey(event, commandFor(event))} />

<Scene>
  {#snippet panel()}
    <Panel hero={clock(match.seconds)} heroRole="timer">
      {#snippet label()}{MODES[room.mode]}, {LEVELS[room.settings.level].toLowerCase()}{/snippet}
      {#if verdict}
        <Message title={verdict} delay={300} />
      {:else if match.mine?.eliminated}
        <Message
          title={text.eliminated}
          body={text.keepWatching(match.place, match.ranking.length)}
        />
      {:else}
        {#if score}<div class="standing">{score}</div>{/if}
        {#if match.untilCut !== null && isPlaying}
          <div class={['standing', { danger: match.isInDanger }]}>
            {match.isInDanger ? text.inDanger : text.position(match.place, match.ranking.length)}
          </div>
          <div role="timer">{text.cutIn(clock(Math.ceil(match.untilCut / 1000)))}</div>
        {:else if TRAITS[room.mode].hasRivals && room.mode !== 'duel' && isPlaying}
          <div>{text.position(match.place, match.ranking.length)}</div>
        {/if}
        <div>{text.remaining(match.remaining)}</div>
      {/if}
    </Panel>
  {/snippet}

  {#snippet slab()}
    <Board play={match}>
      {#snippet layer()}
        <BlockWashes {match} teams={room.teams} />
        <MateLenses {match} teams={room.teams} />
        <Sparks {match} />
      {/snippet}
      {#snippet veil()}<Countdown milliseconds={match.untilStart} />{/snippet}
    </Board>
    <Frost milliseconds={match.frozenFor} />
  {/snippet}

  {#snippet deck()}
    <Dock play={match}><Thaw milliseconds={match.frozenFor} /></Dock>
  {/snippet}

  {#snippet side()}
    <Rivals {match} {room} />
    <div class="tools" role="toolbar" aria-label={text.tools}>
      {#if hasMates}
        <ToolButton
          icon="ping"
          label={text.ping}
          disabled={!isPlaying}
          onclick={() => match.ping()}
        />
      {/if}
      <ToolButton
        icon="notes"
        label={text.notes}
        pressed={match.noting}
        disabled={!isPlaying}
        onclick={() => match.toggleNoting()}
      />
    </div>
  {/snippet}

  {#snippet corner()}
    <RoundButton icon="leave" label={text.leaveRoom} onclick={onleave} />
    <ThemeButton />
  {/snippet}
</Scene>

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
    gap: calc(22 * var(--u));
    height: calc(78 * var(--u));
  }

  @media (max-aspect-ratio: 11/10) {
    .tools {
      height: auto;
      gap: 0;
    }
  }
</style>
