<script lang="ts">
  import { layout } from '../../../layout/layout.svelte';
  import type { Match } from '../../../room/match.svelte';
  import { TRAITS } from '../../../room/modes';
  import { nearest } from '../../../room/nearest';
  import type { Room } from '../../../room/room.svelte';
  import { OWN_COLOR } from '../../../room/teams';
  import { numeral, text } from '../../../text';
  import BlockRows from './BlockRows.svelte';
  import Crowd from './Crowd.svelte';
  import Duelists from './Duelists.svelte';
  import RopeRow from './RopeRow.svelte';
  import type { RivalSide } from './side';
  import Strips from './Strips.svelte';
  import TimeRope from './TimeRope.svelte';

  const BLOCKS_TO_WIN = 3;
  const LONGEST_LIST = { wide: Infinity, stacked: 6, turned: 3 };

  let { match, room }: { match: Match; room: Room } = $props();

  const { mode } = $derived(room);
  const { sharesBoard, hasRivals } = $derived(TRAITS[mode]);
  const space = $derived(layout.isTurned ? 'turned' : layout.isStacked ? 'stacked' : 'wide');
  const open = $derived(match.board.filter(({ kind }) => kind !== 'given').length);
  const best = $derived(Math.max(1, ...match.ranking.map(({ points }) => points)));
  const sides = $derived<RivalSide[]>(hasRivals ? match.ranking.map(describeSide) : describeTeam());
  const pick = $derived(space === 'wide' ? look : undefined);
  const rivals = $derived(sides.filter(({ isMine }) => !isMine));
  const alive = $derived(
    match.ranking.filter(({ eliminated, forfeited }) => !eliminated && !forfeited),
  );
  const nextOut = $derived(
    mode === 'survival' && match.untilCut !== null && alive.length > 1
      ? (alive.at(-1)?.team ?? null)
      : null,
  );

  function describeSide({
    team,
    points,
    solved,
    forfeited,
    eliminated,
  }: Match['ranking'][number]): RivalSide {
    const {
      name = '',
      color = OWN_COLOR,
      players = [],
      isMine = false,
    } = room.teams.of(team) ?? {};
    const isAlone = players.length === 1;
    return {
      id: team,
      name: isMine && isAlone ? text.you : name,
      color,
      players: players.map(({ id }) => id),
      isMine,
      isAway: forfeited || eliminated,
      solved: solved.length,
      loose: solved.length / open,
      points,
      share: points / best,
      blocks: Math.min(BLOCKS_TO_WIN, match.blockCounts.get(team) ?? 0),
      note: forfeited ? text.gaveUp : eliminated ? text.eliminated : '',
    };
  }

  function describeTeam(): RivalSide[] {
    const team = room.me ? [room.me, ...room.teams.mates] : room.teams.mates;
    return team.map(({ id, name, presence }) => {
      const isMine = id === room.you;
      const { points = 0, solved = [] } = match.members.find(({ player }) => player === id) ?? {};
      return {
        id,
        name: isMine ? text.you : name,
        color: room.teams.colorOfPlayer(id),
        players: [id],
        isMine,
        isAway: presence !== 'online',
        solved: solved.length,
        loose: solved.length / open,
        points,
        share: 1,
        blocks: 0,
        note: presence === 'gone' ? text.gaveUp : presence === 'offline' ? text.offline : '',
      };
    });
  }

  function valueOf({ solved, points, blocks }: RivalSide): string {
    if (mode === 'lines') return text.blocks(blocks);
    if (sharesBoard) return numeral(points);
    return mode === 'sprint' ? numeral(solved) : text.progress(solved, open);
  }

  function look({ players }: RivalSide) {
    if (players.length === 1) room.openPerson(players[0]!);
    else room.togglePeople();
  }

  function near(all: RivalSide[], most: number): RivalSide[] {
    const position = match.ranking.findIndex((side) => side === match.mine);
    return nearest(all, position, most);
  }
</script>

{#snippet crowd(all: RivalSide[], label: string)}
  <Crowd
    sides={near(all, LONGEST_LIST[space])}
    {label}
    {valueOf}
    arsenal={match.arsenal}
    onpick={pick}
  />
  {@render everyone()}
{/snippet}

{#snippet everyone()}
  {#if !pick}
    <button aria-label={text.players} onclick={() => room.togglePeople()}></button>
  {/if}
{/snippet}

{#if mode === 'duel'}
  <Duelists {match} {sides} onpick={pick} />
  {@render everyone()}
{:else if mode === 'coop'}
  {@render crowd(sides, text.team)}
{:else if mode === 'sprint' && space === 'stacked'}
  <TimeRope left={match.timeLeft} />
  {@render crowd(sides, text.rivals)}
{:else if mode === 'conquest'}
  {#if space !== 'turned' && sides.length <= (space === 'wide' ? 5 : 4)}
    <Strips {sides} arsenal={match.arsenal} onpick={pick} />
    {@render everyone()}
  {:else}
    {@render crowd(sides, text.standings)}
  {/if}
{:else if mode === 'lines'}
  {#if space !== 'turned' && sides.length <= (space === 'wide' ? 6 : 4)}
    <BlockRows {sides} most={BLOCKS_TO_WIN} arsenal={match.arsenal} onpick={pick} />
    {@render everyone()}
  {:else}
    {@render crowd(sides, text.standings)}
  {/if}
{:else if space !== 'turned' && rivals.length <= 4}
  <RopeRow
    sides={rivals}
    {nextOut}
    detailOf={mode === 'sprint' ? ({ solved }) => text.cellsSolved(solved) : valueOf}
    arsenal={match.arsenal}
    onpick={look}
  />
{:else}
  {@render crowd(rivals, text.rivals)}
{/if}

<style>
  button {
    position: absolute;
    inset: 0;
  }
</style>
