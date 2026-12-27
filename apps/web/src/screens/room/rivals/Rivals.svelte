<script lang="ts">
  import { layout } from '../../../layout/layout.svelte';
  import type { Match } from '../../../room/match.svelte';
  import { tintOf } from '../../../room/colors';
  import { nearest } from '../../../room/nearest';
  import type { Room } from '../../../room/room.svelte';
  import { OWN_COLOR } from '../../../room/teams';
  import { numeral, text } from '../../../text';
  import Pull from './Pull.svelte';
  import Ranking from './Ranking.svelte';
  import type { RivalSide } from './side';

  const BLOCKS_TO_WIN = 3;
  const LONGEST_LIST = { wide: Infinity, stacked: 5, turned: 3 };

  let { match, room }: { match: Match; room: Room } = $props();

  const { mode } = $derived(room);
  const space = $derived(layout.isTurned ? 'turned' : layout.isStacked ? 'stacked' : 'wide');
  const open = $derived(match.board.filter(({ kind }) => kind !== 'given').length);
  const best = $derived(
    Math.max(1, ...(mode === 'coop' ? match.members : match.ranking).map(({ points }) => points)),
  );
  const most = $derived(Math.max(1, ...match.ranking.map(({ solved }) => solved.length)));
  const sides = $derived(mode === 'coop' ? describeTeam() : match.ranking.map(describeSide));
  const shown = $derived(
    nearest(
      sides,
      sides.findIndex(({ isMine }) => isMine),
      LONGEST_LIST[space],
    ),
  );
  const alive = $derived(
    match.ranking.filter(({ eliminated, forfeited }) => !eliminated && !forfeited),
  );
  const nextOut = $derived(
    mode === 'survival' && match.untilCut !== null && alive.length > 1
      ? (alive.at(-1)?.team ?? null)
      : null,
  );
  const mine = $derived(sides.find(({ isMine }) => isMine));
  const theirs = $derived(sides.find(({ isMine }) => !isMine));

  function describeSide(
    { team, points, solved, forfeited, eliminated }: Match['ranking'][number],
    index: number,
  ): RivalSide {
    const {
      name = '',
      color = OWN_COLOR,
      players = [],
      isMine = false,
    } = room.teams.of(team) ?? {};
    return {
      id: team,
      place: index + 1,
      name: isMine && players.length === 1 ? text.you : name,
      color,
      players: players.map(({ id }) => id),
      isMine,
      isAway: forfeited || eliminated,
      note: forfeited ? text.gaveUp : eliminated ? text.eliminated : '',
      ...progressOf(team, solved.length, points),
    };
  }

  function progressOf(team: number, solved: number, points: number) {
    switch (mode) {
      case 'lines': {
        const blocks = Math.min(BLOCKS_TO_WIN, match.blockCounts.get(team) ?? 0);
        return { value: `${blocks} / ${BLOCKS_TO_WIN}`, share: blocks / BLOCKS_TO_WIN };
      }
      case 'conquest':
      case 'duel':
        return { value: numeral(points), share: points / best };
      case 'sprint':
        return { value: numeral(solved), share: solved / most };
      default:
        return { value: text.progress(solved, open), share: solved / open };
    }
  }

  function describeTeam(): RivalSide[] {
    const team = room.me ? [room.me, ...room.teams.mates] : room.teams.mates;
    const pointsOf = (id: number) => match.members.find(({ player }) => player === id)?.points ?? 0;
    return team
      .toSorted((a, b) => pointsOf(b.id) - pointsOf(a.id))
      .map(({ id, name, presence }, index) => {
        const isMine = id === room.you;
        return {
          id,
          place: index + 1,
          name: isMine ? text.you : name,
          color: room.teams.colorOfPlayer(id),
          players: [id],
          isMine,
          isAway: presence !== 'online',
          value: numeral(pointsOf(id)),
          share: pointsOf(id) / best,
          note: presence === 'gone' ? text.gaveUp : presence === 'offline' ? text.offline : '',
        };
      });
  }

  function look({ players }: RivalSide) {
    if (players.length === 1) room.openPerson(players[0]!);
    else room.togglePeople();
  }
</script>

<div class={['rivals', { duel: mode === 'duel' }]}>
  <Ranking
    sides={shown}
    {nextOut}
    label={mode === 'coop' ? text.team : text.standings}
    arsenal={match.arsenal}
    onpick={space === 'wide' ? look : undefined}
  />
  {#if mode === 'duel' && mine && theirs}
    <Pull {match} mine={tintOf(mine.color)} theirs={tintOf(theirs.color)} />
  {/if}
</div>

<style>
  .rivals {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .rivals > :global(ul) {
    flex: 1;
    min-height: 0;
  }

  .duel > :global(ul) {
    flex: none;
    height: auto;
  }

  .duel {
    gap: calc(28 * var(--u));
  }

  .duel > :global(ul > li) {
    flex: none;
    height: calc(110 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .duel {
    gap: calc(8 * var(--u));
    justify-content: center;

    & > :global(ul) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: calc(24 * var(--u));
    }

    & > :global(ul > li) {
      height: auto;
    }

    & > :global(ul .row) {
      grid-template: 'name value' auto / minmax(0, 1fr) auto;
    }

    & > :global(ul .row > i) {
      display: none;
    }
  }

  :global([data-layout~='turned']) .duel {
    gap: calc(8 * var(--u));
    justify-content: center;

    & > :global(ul > li) {
      height: calc(38 * var(--u));
    }
  }
</style>
