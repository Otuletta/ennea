<script lang="ts">
  import { untrack } from 'svelte';

  import type { Recap, Settings, TeamId } from '@sudoku/model';

  import Actions from '../../components/Actions.svelte';
  import Board from '../../components/Board.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { Replay } from '../../replay/replay.svelte';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { TRAITS } from '../../room/modes';
  import { OWN_TINT } from '../../room/teams';
  import { LEVELS, MODES, clock, text } from '../../text/es';
  import { techniqueName } from '../../text/lessons';
  import MomentList from '../review/MomentList.svelte';
  import Moments from '../review/Moments.svelte';
  import Stuck from '../review/Stuck.svelte';
  import Timeline from '../review/Timeline.svelte';
  import { describeOutcome } from './outcome';
  import Ranking from './Ranking.svelte';
  import { bestMoves, playerTracks, teamTracks } from './recap-tracks';

  const LEAST_POINTS = 20;
  const MOST_MOVES = 3;
  const ROOM = 310;
  const LESSON_ROOM = 340;
  const SECOND_ROW = 58;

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
  const outcome = $derived(describeOutcome(room, match, standings));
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

  const under = $derived.by(() => {
    if (replay.stall) return LESSON_ROOM;
    return rows.length > 4 ? ROOM + SECOND_ROW : ROOM;
  });
  const moves = $derived(
    bestMoves(recap, LEAST_POINTS, MOST_MOVES).map(({ at, player, award }) => ({
      at,
      title: techniqueName(award!.technique),
      detail: text.bestMove(award!.points, room.teams.nameOf(player), clock(Math.floor(at / 1000))),
      open: () => replay.seek(at),
    })),
  );
</script>

{#snippet highlights()}
  {#if mode === 'coop' || !sharesBoard}
    <Moments {replay} />
  {:else if moves.length > 0}
    <MomentList title={text.bestMoves} moments={moves} tone="var(--soft)" />
  {/if}
{/snippet}

{#snippet timeline()}<Timeline {replay} mark={turningPoint} />{/snippet}

{#snippet ranking()}
  <Ranking
    {rows}
    watched={sharesBoard ? undefined : replay.track.id}
    onpick={sharesBoard ? undefined : (team) => replay.watch(team)}
  />
{/snippet}

{#snippet next()}
  {#if room.access === 'world'}
    <Pill large main onclick={() => onsearch(room.settings)}>{text.searchAnother}</Pill>
  {:else if room.isHost}
    <Pill large main onclick={() => room.send({ type: 'backToLobby' })}>{text.backToRoom}</Pill>
  {:else if room.host}
    <p>{text.hostDecides(room.host.name)}</p>
  {/if}
{/snippet}

<Scene {under}>
  {#snippet panel()}
    <Panel
      hero={layout.isPhone ? outcome : clock(Math.floor(replay.at / 1000))}
      heroRole={layout.isPhone ? 'heading' : undefined}
      size="small"
    >
      {#snippet label()}
        {MODES[mode]}, {LEVELS[room.settings.level].toLowerCase()}{#if layout.isPhone}, {clock(
            Math.floor(replay.duration / 1000),
          )}{/if}
      {/snippet}
      {#if !layout.isPhone}<h1>{outcome}</h1>{/if}
      {#if turningPoint !== null && !replay.stall}
        <button class="turning" onclick={() => replay.seek(turningPoint)}>
          {text.turningPoint}, {clock(Math.floor(turningPoint / 1000))}
        </button>
      {/if}
      {#if !layout.isPhone}{@render highlights()}{/if}
      {#snippet beside()}
        {#if layout.isPhone && replay.stall}<Stuck stall={replay.stall} />{/if}
      {/snippet}
    </Panel>
  {/snippet}

  {#snippet slab()}<Board play={replay} />{/snippet}

  {#snippet deck()}
    {#if layout.isTurned}
      <div class="review companion">
        {#if replay.stall}{@render highlights()}{:else}{@render ranking()}{/if}
      </div>
    {/if}
    {#if !layout.isPhone}
      {@render timeline()}
    {:else if replay.stall}
      <Actions><Pill large onclick={() => replay.close()}>{text.close}</Pill></Actions>
    {:else}
      <Actions>{@render next()}</Actions>
    {/if}
  {/snippet}

  {#snippet side()}
    {#if layout.isPhone}
      <div class="review">
        {#if layout.isTurned}
          {#if !replay.stall}{@render highlights()}{/if}
          {@render timeline()}
        {:else}
          {@render timeline()}
          {#if !replay.stall}{@render ranking()}{/if}
          {@render highlights()}
        {/if}
      </div>
    {:else}
      {@render ranking()}
      <div class="next">{@render next()}</div>
    {/if}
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

  @media (hover: hover) {
    .turning:hover {
      color: var(--ink);
    }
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

  :global([data-layout='tall']) .turning {
    margin-bottom: calc(6 * var(--u));
  }

  :global([data-layout~='phone']) {
    .turning {
      position: relative;
      margin: 0;
      padding: calc(4 * var(--u)) 0;
      line-height: 1.5;
    }

    .turning::after {
      content: '';
      position: absolute;
      inset: calc(50% - 22px) -8px;
    }

    .review {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      align-self: start;
      gap: calc(14 * var(--u));
    }

    p {
      flex: 1;
      max-width: none;
      padding: calc(18 * var(--u)) 0;
      font-size: max(14px, calc(20 * var(--u)));
      text-align: center;
    }
  }

  :global([data-layout~='turned']) .review {
    padding-top: calc(12 * var(--u));

    &:not(.companion) {
      align-self: end;
      gap: max(26px, calc(34 * var(--u)));
    }
  }
</style>
