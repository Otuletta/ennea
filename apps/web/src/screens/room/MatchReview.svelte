<script lang="ts">
  import { untrack, type Snippet } from 'svelte';

  import type { Recap } from '@sudoku/model';

  import BarButton from '../../components/BarButton.svelte';
  import Board from '../../components/Board.svelte';
  import Clock from '../../components/Clock.svelte';
  import Picker from '../../components/Picker.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import Status from '../../components/Status.svelte';
  import Table from '../../components/Table.svelte';
  import TableTitle from '../../components/TableTitle.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { Replay } from '../../replay/replay.svelte';
  import type { Match } from '../../room/match.svelte';
  import { TRAITS } from '../../room/modes';
  import type { Room } from '../../room/room.svelte';
  import { LEVELS, MODES, clock, numeral, text } from '../../text';
  import Review from '../review/Review.svelte';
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

  const { mode, settings, teams } = $derived(room);
  const { sharesBoard } = $derived(TRAITS[mode]);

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
      return {
        ...track,
        solved: solves.length,
        points: solves.reduce(
          (sum, { award }) => sum + (award ? award.points * award.multiplier : 0),
          0,
        ),
      };
    }),
  );
  const best = $derived(Math.max(1, ...scored.map(({ points }) => points)));
  const ranked = $derived(scored.toSorted((a, b) => b.points - a.points));
  const sides = $derived<RivalSide[]>(
    (sharesBoard ? ranked : scored).map(({ id, color, points }) => {
      const team = mode === 'coop' ? undefined : teams.of(id);
      const isMine = team ? team.isMine : id === room.you;
      const isAlone = (team?.players.length ?? 1) === 1;
      return {
        id,
        color,
        isMine,
        place: ranked.findIndex((track) => track.id === id) + 1,
        name: isMine && isAlone ? text.you : (team?.name ?? teams.nameOf(id)),
        players: [],
        isAway: false,
        value: numeral(points),
        share: points / best,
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
</script>

<Table {panel}>
  {#snippet corner()}
    <BarButton icon="close" label={text.leaveReview} onclick={onclose} />
  {/snippet}
  {#snippet title()}<TableTitle title={MODES[mode]} detail={LEVELS[settings.level]} />{/snippet}
  {#snippet time()}<Clock time={clock(Math.floor(replay.at / 1000))} />{/snippet}
  {#snippet status()}<Status>{text.progress(solved, replay.total)}</Status>{/snippet}
  {#snippet pacer()}
    {#if !sharesBoard && layout.name !== 'wide'}
      <Picker
        label={text.standings}
        items={boards}
        value={String(replay.track.id)}
        onpick={(id) => replay.watch(Number(id))}
      />
    {:else}
      <Ranking
        sides={layout.name === 'wide' ? sides : sides.slice(0, layout.isTurned ? 3 : 5)}
        label={text.standings}
        chosen={sharesBoard ? undefined : replay.track.id}
        onpick={sharesBoard ? undefined : ({ id }) => replay.watch(id)}
      />
    {/if}
  {/snippet}
  {#snippet board()}
    <Board play={replay}>
      {#snippet layer()}<Sparks sparks={replay.sparks} />{/snippet}
    </Board>
  {/snippet}
  {#snippet review()}
    <Review {replay} authorOf={({ player }) => teams.nameOf(player ?? -1)} />
  {/snippet}
</Table>
