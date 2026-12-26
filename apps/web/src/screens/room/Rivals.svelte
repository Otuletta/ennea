<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  import type { TeamId } from '@sudoku/model';

  import MiniBoard from '../../components/MiniBoard.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { CELLS } from '../../play/cells';
  import type { Match } from '../../room/match.svelte';
  import { nearest } from '../../room/nearest';
  import type { Room } from '../../room/room.svelte';
  import { OWN_TINT } from '../../room/teams';
  import { numeral, text } from '../../text/es';
  import BlockMap from './BlockMap.svelte';
  import Ailment from './powers/Ailment.svelte';
  import Ranking from './Ranking.svelte';
  import Rope from './Rope.svelte';

  const CROWDS = [2, 6, 9, Infinity];
  const BLOCKS_IN_LINE = 3;
  const SMALL_GROUP = 3;
  const LARGE_GROUP = 8;

  let { match, room }: { match: Match; room: Room } = $props();

  const given = $derived(CELLS.filter((cell) => match.board[cell]!.kind === 'given'));
  const total = $derived(CELLS.length - given.length);
  const position = $derived(match.ranking.findIndex((side) => side === match.mine));
  const rivals = $derived(
    match.ranking.flatMap((side) => {
      const team = room.teams.of(side.team);
      if (!team || team.isMine) return [];
      const { tint, name, players } = team;
      return [{ ...side, tint, name, players: players.map(({ id }) => id) }];
    }),
  );
  const hasRoomForAll = $derived(layout.name === 'wide');
  const shown = $derived(hasRoomForAll ? rivals : nearest(rivals, position, LARGE_GROUP - 1));
  const sides = $derived(
    hasRoomForAll ? match.ranking : nearest(match.ranking, position, LARGE_GROUP),
  );
  const rows = $derived(
    sides.map(({ team, points, forfeited }) => ({
      id: team,
      name: room.teams.of(team)?.name ?? '',
      tint: room.teams.of(team)?.tint ?? OWN_TINT,
      score: numeral(points),
      share: room.mode === 'lines' ? blocksOf(team) / BLOCKS_IN_LINE : points / best,
      detail: room.mode === 'lines' && !isCrowd ? text.blocks(blocksOf(team)) : '',
      note: forfeited ? text.gaveUp : '',
      players: room.teams.of(team)?.players.map(({ id }) => id),
    })),
  );
  const best = $derived(Math.max(1, ...match.ranking.map(({ points }) => points)));
  const earned = $derived(new Map(match.members.map(({ player, points }) => [player, points])));
  const team = $derived([
    { id: room.you, name: text.you, tint: OWN_TINT, presence: 'online' },
    ...room.teams.mates.map(({ id, name, presence }) => {
      return { id, name, tint: room.teams.tintOfPlayer(id), presence };
    }),
  ]);
  const group = $derived((room.mode === 'coop' ? team : rivals).length);
  const isCrowd = $derived(group > SMALL_GROUP);
  const isThrong = $derived(group > LARGE_GROUP);
  const pointsText = $derived.by(() => {
    if (isThrong) return numeral;
    if (layout.name === 'wide') return text.points;
    return layout.isPhone && isCrowd ? numeral : text.fewPoints;
  });
  const columns = $derived(CROWDS.findIndex((most) => rivals.length <= most) + 1);

  function blocksOf(team: TeamId): number {
    return Math.min(BLOCKS_IN_LINE, match.blockCounts.get(team) ?? 0);
  }
</script>

{#if room.mode === 'duel'}
  <Rope {match} teams={room.teams} {given} />
{:else if room.mode === 'conquest' || room.mode === 'lines'}
  <div class="shared">
    {#if room.mode === 'lines' && !(layout.isTurned && isCrowd)}
      <BlockMap {match} teams={room.teams} />
    {/if}
    <Ranking {rows} arsenal={match.arsenal} />
  </div>
{:else if room.mode === 'coop'}
  <ul class={['mates', { crowd: isCrowd, throng: isThrong }]} aria-label={text.team}>
    {#each team as { id, name, tint, presence } (id)}
      <li class={{ away: presence !== 'online' }} data-players={id} style:--tint={tint}>
        <span>{name}</span>
        <small>
          {#if presence === 'online'}
            <Ailment arsenal={match.arsenal} players={[id]}>
              {pointsText(earned.get(id) ?? 0)}
            </Ailment>
          {:else}
            {presence === 'gone' ? text.gaveUp : text.offline}
          {/if}
        </small>
      </li>
    {/each}
  </ul>
{:else}
  <ul
    class={['boards', { crowd: isCrowd, throng: isThrong }]}
    style:--columns={columns}
    aria-label={text.rivals}
  >
    {#each shown as { team, solved, points, forfeited, eliminated, tint, name, players } (team)}
      <li
        class={{ away: forfeited || eliminated }}
        data-players={players.join(' ')}
        animate:flip={{ duration: 420, easing: cubicOut }}
        style:--tint={tint}
      >
        <div class="board">
          <MiniBoard {given} {solved} {tint} />
          <Ailment arsenal={match.arsenal} {players} />
        </div>
        <span class="name">{name}</span>
        <small>
          {#if forfeited}
            {text.gaveUp}
          {:else}
            {eliminated ? text.eliminated : text.progress(solved.length, total)}
          {/if}
        </small>
        <small class="points">{pointsText(points)}</small>
      </li>
    {/each}
  </ul>
{/if}

<style>
  ul {
    margin: auto 0;
    padding: 0;
    list-style: none;
    line-height: 1.3;
  }

  .shared {
    display: contents;
  }

  .boards {
    display: grid;
    grid-template-columns: repeat(var(--columns), calc((210 / var(--columns) + 4) * var(--u)));
    gap: calc((34 - 6 * var(--columns)) * var(--u));
  }

  .boards li {
    min-width: 0;
    text-align: right;
  }

  .board {
    position: relative;
  }

  .name {
    display: block;
    margin-top: calc(10 * var(--u));
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(12px, calc(19 * var(--u)));
    font-weight: 600;
    color: var(--tint);
  }

  small {
    display: block;
    font-size: max(11px, calc(16 * var(--u)));
    color: var(--soft);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .throng.boards small:not(.points) {
    display: none;
  }

  .mates {
    text-align: right;
  }

  .mates li {
    margin-bottom: calc(14 * var(--u));
    font-size: max(15px, calc(24 * var(--u)));
    font-weight: 600;
    color: var(--tint);
  }

  .mates span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .throng.mates {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: calc(24 * var(--u));
    width: calc(250 * var(--u));
  }

  .throng.mates li {
    font-size: max(13px, calc(19 * var(--u)));
  }

  .throng.mates span {
    display: block;
  }

  .away {
    opacity: 0.45;
  }

  :global([data-layout='tall']) {
    ul {
      margin: 0;
    }

    .boards {
      grid-template-columns: repeat(7, minmax(0, calc(76 * var(--u))));
      flex: 1;
      gap: calc(10 * var(--u));
    }

    .boards li {
      text-align: center;
    }

    .throng.mates {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0 calc(16 * var(--u));
      text-align: left;
    }

    .throng.mates li {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      margin-bottom: calc(6 * var(--u));
    }

    .mates {
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      gap: calc(24 * var(--u));
    }
  }

  :global([data-layout~='phone']) {
    ul {
      margin: 0 calc(8 * var(--u)) calc(12 * var(--u));
    }

    .shared {
      display: flex;
      align-items: center;
      gap: calc(24 * var(--u));
      min-height: calc(66 * var(--u));
      margin: 0 calc(15 * var(--u)) calc(12 * var(--u));
    }

    .shared > :global(ol) {
      flex: 1;
    }

    .boards {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: calc(14 * var(--u));
    }

    .boards li {
      display: grid;
      grid-template: repeat(3, auto) / calc(60 * var(--u)) minmax(0, 1fr);
      align-content: center;
      align-self: start;
      column-gap: calc(12 * var(--u));
      text-align: left;
    }

    .board {
      grid-row: span 3;
    }

    .name {
      align-self: end;
      margin: 0;
      font-size: max(13px, calc(20 * var(--u)));
      line-height: 1.2;
    }

    small {
      font-size: max(11px, calc(17 * var(--u)));
      line-height: 1.3;
      white-space: nowrap;
    }

    .boards.crowd {
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: calc(9 * var(--u));
    }

    .boards.crowd li {
      display: block;
      text-align: center;
    }

    .boards.crowd .name {
      margin-top: calc(3 * var(--u));
      font-size: max(10px, calc(15 * var(--u)));
    }

    .boards.crowd small:not(.points) {
      display: none;
    }

    .boards.crowd .points {
      font-size: max(10px, calc(14 * var(--u)));
    }

    .mates {
      display: flex;
      flex-wrap: wrap;
      align-content: center;
      gap: calc(4 * var(--u)) calc(28 * var(--u));
      min-height: calc(64 * var(--u));
      text-align: left;
    }

    .mates li {
      display: flex;
      align-items: center;
      gap: calc(10 * var(--u));
      margin: 0;
      font-size: max(14px, calc(20 * var(--u)));
    }

    .mates li::before {
      content: '';
      width: calc(16 * var(--u));
      height: calc(16 * var(--u));
      border: calc(2.5 * var(--u)) solid var(--tint);
      border-radius: calc(5 * var(--u));
    }

    .mates.crowd {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      width: auto;
    }

    .mates.crowd li {
      justify-content: space-between;
      font-size: max(12px, calc(18 * var(--u)));
    }

    .mates.crowd li::before {
      display: none;
    }
  }

  :global([data-layout~='turned']) {
    ul,
    .shared {
      margin-block: calc(12 * var(--u));
    }

    .shared {
      flex-direction: column;
      align-items: stretch;
    }

    .boards {
      grid-template-columns: minmax(0, 1fr);
      gap: calc(8 * var(--u));
    }

    .boards li {
      grid-template-columns: calc(44 * var(--u)) minmax(0, 1fr);
    }

    .boards.crowd {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .mates.crowd {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-height: 320px) {
    :global([data-layout~='turned']) .boards {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    :global([data-layout~='turned']) .boards.crowd {
      grid-template-columns: repeat(7, minmax(0, 1fr));
    }

    :global([data-layout~='turned']) .throng.mates {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      column-gap: calc(14 * var(--u));
    }
  }
</style>
