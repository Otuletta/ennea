<script lang="ts">
  import { untrack, type Snippet } from 'svelte';

  import type { Recap } from '@sudoku/model';

  import Board from '../../components/Board.svelte';
  import Clock from '../../components/Clock.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import Table from '../../components/Table.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { Replay } from '../../replay/replay.svelte';
  import type { Match } from '../../room/match.svelte';
  import { TRAITS } from '../../room/modes';
  import type { Room } from '../../room/room.svelte';
  import Loosening from '../../ropes/Loosening.svelte';
  import { clock, numeral, text } from '../../text';
  import Review from '../review/Review.svelte';
  import { playerTracks, teamTracks } from './recap-tracks';
  import Crowd from './rivals/Crowd.svelte';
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

  const sides = $derived<RivalSide[]>(
    replay.tracks.map(({ id, color }) => {
      const team = mode === 'coop' ? undefined : teams.of(id);
      const isMine = team ? team.isMine : id === room.you;
      const isAlone = (team?.players.length ?? 1) === 1;
      const solves = replay.solvesOf(id);
      return {
        id,
        color,
        isMine,
        name: isMine && isAlone ? text.you : (team?.name ?? teams.nameOf(id)),
        players: [],
        isAway: false,
        solved: solves.length,
        loose: solves.length / replay.total,
        points: solves.reduce(
          (sum, { award }) => sum + (award ? award.points * award.multiplier : 0),
          0,
        ),
        share: 1,
        blocks: 0,
        note: '',
      };
    }),
  );
  const solved = $derived(
    sharesBoard ? replay.total - replay.remaining : replay.solvesOf(replay.track.id).length,
  );
</script>

<Table exit={{ label: text.leaveReview, act: onclose }} {panel}>
  {#snippet corner()}
    <RoundButton icon="close" label={text.leaveReview} onclick={onclose} />
  {/snippet}
  {#snippet rope()}
    <Loosening
      name={mode === 'coop' ? 'team' : `loosening-${settings.level}`}
      loose={solved / replay.total}
      label={text.progress(solved, replay.total)}
    />
  {/snippet}
  {#snippet time()}<Clock time={clock(Math.floor(replay.at / 1000))} />{/snippet}
  {#snippet rail()}
    <Crowd
      {sides}
      label={text.standings}
      valueOf={({ points, solved }) =>
        layout.isStacked && !sharesBoard ? numeral(solved) : numeral(points)}
      chosen={sharesBoard ? undefined : replay.track.id}
      onpick={sharesBoard ? undefined : ({ id }) => replay.watch(id)}
    />
  {/snippet}
  {#snippet board()}
    <Board play={replay}>
      {#snippet layer()}<Sparks sparks={replay.sparks} />{/snippet}
    </Board>
  {/snippet}
  {#snippet low()}
    <Review {replay} authorOf={({ player }) => teams.nameOf(player ?? -1)} />
  {/snippet}
</Table>
