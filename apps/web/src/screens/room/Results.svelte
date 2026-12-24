<script lang="ts">
  import { untrack } from 'svelte';

  import type { Recap, Settings, TeamId } from '@sudoku/model';

  import Board from '../../components/Board.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { Replay } from '../../replay/replay.svelte';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { TRAITS } from '../../room/modes';
  import { OWN_TINT } from '../../room/teams';
  import { LEVELS, MODES, clock, text } from '../../text/es';
  import { techniqueName } from '../../text/lessons';
  import MomentList from '../review/MomentList.svelte';
  import Moments from '../review/Moments.svelte';
  import Timeline from '../review/Timeline.svelte';
  import { describeOutcome } from './outcome';
  import Ranking from './Ranking.svelte';
  import { bestMoves, playerTracks, teamTracks } from './recap-tracks';

  const LEAST_POINTS = 20;
  const MOST_MOVES = 3;

  interface Props {
    room: Room;
    match: Match;
    recap: Recap;
    onleave: () => void;
    onsearch: (settings: Settings) => void;
  }

  let { room, match, recap, onleave, onsearch }: Props = $props();

  const mode = $derived(room.mode);
  const { sharesBoard, paysPoints } = $derived(TRAITS[mode]);
  const standings = $derived(match.standings ?? []);
  const turningPoint = $derived(recap.turningPoint?.at ?? null);

  const replay = untrack(() => {
    const tracks =
      mode === 'coop' ? playerTracks(recap, room.teams) : teamTracks(recap, room.teams);
    return new Replay(match.board, tracks, sharesBoard);
  });

  const rows = $derived.by(() => {
    if (mode === 'coop') {
      return replay.tracks.map(({ id, tint, solves }) => ({
        id,
        name: room.teams.nameOf(id),
        tint,
        score: String(solves.length),
        share: solves.length / replay.total,
        note: '',
      }));
    }
    const countsPoints = paysPoints || mode === 'lines';
    const best = Math.max(1, ...standings.map(({ points }) => points));
    return standings.map(({ team, points, solved, forfeited }) => ({
      id: team,
      name: room.teams.of(team)?.name ?? '',
      tint: room.teams.of(team)?.tint ?? OWN_TINT,
      score: countsPoints ? String(points) : `${solved} / ${replay.total}`,
      share: countsPoints ? points / best : solved / replay.total,
      note: noteOn(team, forfeited),
    }));
  });

  function noteOn(team: TeamId, forfeited: boolean): string {
    if (forfeited) return text.gaveUp;
    const wasEliminated = match.ranking.some((side) => side.team === team && side.eliminated);
    return wasEliminated ? text.eliminated : '';
  }

  const moves = $derived(
    bestMoves(recap, LEAST_POINTS, MOST_MOVES).map(({ at, player, award }) => ({
      at,
      title: techniqueName(award!.technique),
      detail: text.bestMove(award!.points, room.teams.nameOf(player), clock(Math.floor(at / 1000))),
      open: () => replay.seek(at),
    })),
  );
</script>

<Scene>
  {#snippet panel()}
    <Panel hero={clock(Math.floor(replay.at / 1000))}>
      {#snippet label()}{MODES[mode]}, {LEVELS[room.settings.level].toLowerCase()}{/snippet}
      <h1>{describeOutcome(room, match, standings)}</h1>
      {#if turningPoint !== null && !replay.stall}
        <button class="turning" onclick={() => replay.seek(turningPoint)}>
          {text.turningPoint}, {clock(Math.floor(turningPoint / 1000))}
        </button>
      {/if}
      {#if mode === 'coop' || !sharesBoard}
        <Moments {replay} />
      {:else if moves.length > 0}
        <MomentList title={text.bestMoves} moments={moves} tone="var(--soft)" />
      {/if}
    </Panel>
  {/snippet}

  {#snippet slab()}<Board play={replay} />{/snippet}

  {#snippet deck()}<Timeline {replay} mark={turningPoint} />{/snippet}

  {#snippet side()}
    <Ranking
      {rows}
      watched={sharesBoard ? undefined : replay.track.id}
      onpick={sharesBoard ? undefined : (team) => replay.watch(team)}
    />
    <div class="next">
      {#if room.access === 'world'}
        <Pill large main onclick={() => onsearch(room.settings)}>{text.searchAnother}</Pill>
      {:else if room.isHost}
        <Pill large main onclick={() => room.send({ type: 'backToLobby' })}>
          {text.backToRoom}
        </Pill>
      {:else if room.host}
        <p>{text.hostDecides(room.host.name)}</p>
      {/if}
    </div>
  {/snippet}

  {#snippet corner()}
    <RoundButton icon="leave" label={text.leaveRoom} onclick={onleave} />
    <ThemeButton />
  {/snippet}
</Scene>

<style>
  h1 {
    margin: 0 0 calc(10 * var(--u));
    font-size: max(20px, calc(34 * var(--u)));
    font-weight: 500;
    line-height: 1.12;
    letter-spacing: -0.015em;
    color: var(--ink);
    text-wrap: balance;
  }

  .turning {
    margin-bottom: calc(18 * var(--u));
    text-decoration: underline dotted;
    text-underline-offset: 0.25em;
    text-align: left;
    transition: color 0.2s ease;
  }

  .turning:hover {
    color: var(--ink);
  }

  .next {
    display: grid;
    flex: none;
    align-items: center;
    height: calc(78 * var(--u));
  }

  p {
    max-width: calc(240 * var(--u));
    margin: 0;
    font-size: max(13px, calc(17 * var(--u)));
    line-height: 1.4;
    text-align: right;
    text-wrap: balance;
    color: var(--soft);
  }
</style>
