<script lang="ts">
  import { untrack } from 'svelte';

  import type { Recap, Settings, TeamId } from '@sudoku/model';

  import Actions from '../../components/Actions.svelte';
  import Board from '../../components/Board.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ScoreLine from '../../components/ScoreLine.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { Replay } from '../../replay/replay.svelte';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { TRAITS } from '../../room/modes';
  import { OWN_TINT } from '../../room/teams';
  import { LEVELS, MODES, clock, numeral, text } from '../../text/es';
  import Moments from '../review/Moments.svelte';
  import Stuck from '../review/Stuck.svelte';
  import Timeline from '../review/Timeline.svelte';
  import { describeOutcome } from './outcome';
  import ChatButton from './chat/ChatButton.svelte';
  import PeopleButton from './people/PeopleButton.svelte';
  import Ranking from './Ranking.svelte';
  import { playerTracks, teamTracks } from './recap-tracks';
  import Rematch from './Rematch.svelte';

  const ROOM = 360;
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
  const { sharesBoard, isDecidedByPoints } = $derived(TRAITS[mode]);
  const standings = $derived(match.standings ?? []);
  const outcome = $derived(describeOutcome(room, match, standings));

  const replay = untrack(() => {
    const tracks =
      mode === 'coop' ? playerTracks(recap, room.teams) : teamTracks(recap, room.teams);
    const turn = recap.turningPoint?.decisive;
    return new Replay(match.board, tracks, { sharesBoard, turn });
  });

  const hasEnded = $derived(replay.at >= replay.duration);
  const best = $derived(Math.max(1, ...standings.map(({ points }) => points)));
  const rows = $derived.by(() => {
    if (mode === 'coop') {
      return replay.tracks.map(({ id, tint }) => {
        const name = room.teams.nameOf(id);
        return { id, name, tint, ...tallyOf(id), detail: '', note: '' };
      });
    }
    return standings.map(({ team, points, bonus, forfeited, eliminated }) => {
      const { name = '', tint = OWN_TINT } = room.teams.of(team) ?? {};
      const note = forfeited ? text.gaveUp : eliminated ? text.eliminated : '';
      if (!hasEnded) return { id: team, name, tint, ...tallyOf(team), detail: '', note };
      const { score, share } = tallyOf(team, points);
      const detail = [progressOf(team), bonus > 0 ? text.bonus(bonus) : ''];
      return {
        id: team,
        name,
        tint,
        score,
        share,
        detail: detail.filter(Boolean).join(', '),
        note,
      };
    });
  });

  function tallyOf(id: number, points = earnedBy(id)): { score: string; share: number } {
    const share = isDecidedByPoints ? points / best : replay.solvesOf(id).length / replay.total;
    return { score: numeral(points), share };
  }

  function earnedBy(id: number): number {
    return replay
      .solvesOf(id)
      .reduce((sum, { award }) => sum + (award ? award.points * award.multiplier : 0), 0);
  }

  function progressOf(team: TeamId): string {
    if (mode === 'lines') return text.blocks(match.blockCounts.get(team) ?? 0);
    return sharesBoard ? '' : text.progress(replay.solvesOf(team).length, replay.total);
  }

  const under = $derived.by(() => {
    if (replay.stall) return LESSON_ROOM;
    return rows.length > 4 ? ROOM + SECOND_ROW : ROOM;
  });
</script>

{#snippet highlights()}
  <Moments {replay} authorOf={({ player }) => room.teams.nameOf(player ?? -1)} />
{/snippet}

{#snippet total()}<p class="total">{text.total(match.score)}</p>{/snippet}

{#snippet timeline()}<Timeline {replay} />{/snippet}

{#snippet ranking()}
  <Ranking
    {rows}
    watched={sharesBoard ? undefined : replay.track.id}
    onpick={sharesBoard ? undefined : (team) => replay.watch(team)}
  />
{/snippet}

{#snippet next()}
  <Rematch {room} />
  {#if room.access === 'world'}
    <Pill large onclick={() => onsearch(room.settings)}>{text.searchAnother}</Pill>
  {:else if room.isHost}
    <Pill large onclick={() => room.send({ type: 'backToLobby' })}>{text.backToRoom}</Pill>
  {:else if room.host && !layout.isPhone}
    <p class="wait">{text.hostDecides(room.host.name)}</p>
  {/if}
{/snippet}

<Scene {under}>
  {#snippet panel()}
    <Panel
      hero={layout.isPhone ? outcome : clock(Math.floor(replay.at / 1000))}
      heroRole={layout.isPhone ? 'heading' : undefined}
      size="small"
      raised
    >
      {#snippet label()}
        {MODES[mode]}, {LEVELS[room.settings.level].toLowerCase()}{#if layout.isPhone}, {clock(
            Math.floor(replay.duration / 1000),
          )}{/if}
      {/snippet}
      {#if !layout.isPhone}<h1>{outcome}</h1>{/if}
      {#if layout.isPhone}
        {#if layout.isUpright || !(sharesBoard || replay.stall)}{@render total()}{/if}
      {:else if !layout.isPhone && !replay.stall}
        <div class="tally">
          <ScoreLine score={match.score} />
          {#if mode === 'coop' && match.score.time > 0}
            <p class="bonus">{text.bonus(match.score.time)}</p>
          {/if}
        </div>
      {/if}
      {#if !layout.isPhone}{@render highlights()}{/if}
      {#snippet beside()}
        {#if layout.isPhone && replay.stall}<Stuck stall={replay.stall} />{/if}
      {/snippet}
    </Panel>
  {/snippet}

  {#snippet slab()}
    <Board play={replay}>
      {#snippet layer()}<Sparks sparks={replay.sparks} />{/snippet}
    </Board>
  {/snippet}

  {#snippet deck()}
    {#if layout.isTurned}
      <div class="review companion">
        {#if replay.stall}
          {@render highlights()}
        {:else}
          {#if sharesBoard}{@render total()}{/if}
          {@render ranking()}
        {/if}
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
    <ChatButton {room} />
    <PeopleButton {room} />
    <RoundButton icon="leave" label={text.leaveRoom} onclick={onleave} />
    {#if !layout.isPhone}<ThemeButton />{/if}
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

  .next {
    display: grid;
    flex: none;
    justify-items: end;
    gap: calc(12 * var(--u));
    margin-top: calc(20 * var(--u));
  }

  .total {
    margin: 0;
    color: var(--soft);
  }

  .bonus {
    margin: calc(-6 * var(--u)) 0 calc(10 * var(--u));
  }

  .wait {
    max-width: calc(240 * var(--u));
    margin: 0;
    font-size: max(13px, calc(17 * var(--u)));
    line-height: 1.4;
    text-align: right;
    text-wrap: balance;
    color: var(--soft);
  }

  :global([data-layout='tall']) {
    h1 {
      margin-bottom: calc(4 * var(--u));
    }

    .tally {
      display: flex;
      align-items: baseline;
      gap: calc(16 * var(--u));
    }

    .bonus {
      margin: 0;
    }

    .next {
      --pill-height: calc(60 * var(--u));

      gap: calc(8 * var(--u));
      margin: 0;
    }
  }

  :global([data-layout~='phone']) {
    .total {
      margin-top: calc(9 * var(--u));
    }

    .review {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      align-self: start;
      gap: calc(14 * var(--u));
    }
  }

  :global([data-layout~='turned']) .total {
    font-size: max(13px, calc(19 * var(--u)));
    line-height: 1.3;
  }

  :global([data-layout~='turned']) .companion .total {
    margin: 0 calc(8 * var(--u));
  }

  :global([data-layout~='turned']) .review {
    padding-top: calc(12 * var(--u));
    gap: calc(8 * var(--u));

    &:not(.companion) {
      align-self: end;
      gap: max(26px, calc(34 * var(--u)));
    }
  }
</style>
