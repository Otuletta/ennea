<script lang="ts">
  import { untrack, type Snippet } from 'svelte';

  import type { Recap } from '@sudoku/model';

  import BarButton from '../../components/BarButton.svelte';
  import Board from '../../components/Board.svelte';
  import Clock from '../../components/Clock.svelte';
  import Message from '../../components/Message.svelte';
  import Picker from '../../components/Picker.svelte';
  import Pill from '../../components/Pill.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import Status from '../../components/Status.svelte';
  import Table from '../../components/Table.svelte';
  import TableTitle from '../../components/TableTitle.svelte';
  import { layout } from '../../layout/layout.svelte';
  import type { Moment } from '../../replay/moments';
  import { Replay } from '../../replay/replay.svelte';
  import type { Match } from '../../room/match.svelte';
  import { TRAITS } from '../../room/modes';
  import type { Room } from '../../room/room.svelte';
  import { LEVELS, MODES, explain, numeral, text, timeOf } from '../../text';
  import { describeMoment } from '../review/describe';
  import Timeline from '../review/Timeline.svelte';
  import { playerTracks, teamTracks } from './recap-tracks';
  import Ranking from './rivals/Ranking.svelte';
  import type { RivalSide } from './rivals/side';

  interface Props {
    room: Room;
    match: Match;
    recap: Recap;
    panel?: Snippet;
    onclose: () => void;
  }

  let { room, match, recap, panel, onclose }: Props = $props();

  const LONGEST_LIST = 5;

  const { mode, settings, teams } = $derived(room);
  const { sharesBoard, isDecidedByPoints } = $derived(TRAITS[mode]);
  const countsPoints = $derived(isDecidedByPoints || mode === 'coop');

  const replay = untrack(() => {
    const tracks = mode === 'coop' ? playerTracks(recap, teams) : teamTracks(recap, teams);
    return new Replay(match.board, tracks, {
      sharesBoard,
      isWashed: mode === 'conquest',
      turn: recap.turningPoint?.decisive,
    });
  });

  const scored = $derived(
    replay.tracks.map((track) => {
      const solves = replay.solvesOf(track.id);
      const points = solves.reduce(
        (sum, { award }) => sum + (award ? award.points * award.multiplier : 0),
        0,
      );
      return { ...track, score: countsPoints ? points : solves.length };
    }),
  );
  const best = $derived(
    countsPoints ? Math.max(1, ...scored.map(({ score }) => score)) : replay.total,
  );
  const sides = $derived<RivalSide[]>(
    scored
      .toSorted((a, b) => b.score - a.score)
      .map(({ id, color, score }) => {
        const team = mode === 'coop' ? undefined : teams.of(id);
        const isMine = team ? team.isMine : id === room.you;
        const isAlone = (team?.players.length ?? 1) === 1;
        return {
          id,
          color,
          isMine,
          place: scored.filter((track) => track.score > score).length + 1,
          name: isMine && isAlone ? text.you : (team?.name ?? teams.nameOf(id)),
          players: [],
          isAway: false,
          value: countsPoints ? numeral(score) : text.progress(score, replay.total),
          share: score / best,
          note: '',
        };
      }),
  );
  const boards = $derived(
    sides.map(({ id, name }) => ({
      id: String(id),
      title: name,
      detail: text.progress(replay.solvesOf(id).length, replay.total),
    })),
  );
  const solved = $derived(
    sharesBoard ? replay.total - replay.remaining : replay.solvesOf(replay.track.id).length,
  );

  const lesson = $derived(replay.hint ? explain(replay.hint) : null);
  const isChoosing = $derived(!sharesBoard && layout.isStacked && sides.length > LONGEST_LIST);
  const now = $derived.by(() => {
    if (!replay.moment) return [text.solvedOf(solved, replay.total)];
    const { title, detail } = describe(replay.moment);
    return [detail, title];
  });

  const describe = (moment: Moment) =>
    describeMoment(moment, ({ player }) =>
      player === room.you ? text.you : teams.nameOf(player ?? -1),
    );

  function nameOf(moment: Moment): string {
    const { title, detail, time } = describe(moment);
    return `${title}, ${detail}, ${time}`;
  }
</script>

{#snippet told()}
  <Message title={lesson!.title} body={lesson!.body}>
    <Pill onclick={() => replay.close()}>{text.close}</Pill>
  </Message>
{/snippet}

{#snippet ranking(shown: RivalSide[])}
  <Ranking
    sides={shown}
    label={text.standings}
    chosen={sharesBoard ? undefined : replay.track.id}
    onpick={sharesBoard ? undefined : ({ id }) => replay.watch(id)}
  />
{/snippet}

{#snippet rivals()}
  {#if isChoosing}
    <Picker
      label={text.standings}
      items={boards}
      value={String(replay.track.id)}
      onpick={(id) => replay.watch(Number(id))}
    />
  {:else}
    {@render ranking(layout.isStacked ? sides.slice(0, LONGEST_LIST) : sides)}
  {/if}
{/snippet}

<Table {panel} message={lesson ? told : undefined} rivals={layout.isTurned ? undefined : rivals}>
  {#snippet corner()}
    <BarButton icon="close" label={text.leaveReview} onclick={onclose} />
  {/snippet}
  {#snippet title()}
    <TableTitle title={text.replay} detail="{MODES[mode]}, {LEVELS[settings.level]}" />
  {/snippet}
  {#snippet time()}<Clock time={timeOf(replay.at)} />{/snippet}
  {#snippet status()}
    {#if !layout.isStacked}
      {#each now as line (line)}<Status>{line}</Status>{/each}
    {/if}
  {/snippet}
  {#snippet board()}
    <Board play={replay}>
      {#snippet layer()}<Sparks sparks={replay.sparks} />{/snippet}
    </Board>
  {/snippet}
  {#snippet keys()}
    {#if layout.isStacked}<p>{now.join('. ')}</p>{/if}
    <Timeline {replay} {nameOf} />
    {#if layout.isTurned}<div>{@render ranking(sides)}</div>{/if}
  {/snippet}
</Table>

<style>
  p {
    margin: auto 0;
    color: var(--soft);
    font-size: max(15px, calc(17 * var(--u)));
    line-height: 1.3;
    text-align: center;
  }

  div {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: none;
  }

  div > :global(ul) {
    height: auto;
    padding: 0 calc(6 * var(--u));
  }

  div > :global(ul > li) {
    flex-shrink: 0;
  }
</style>
