<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  import MiniBoard from '../../components/MiniBoard.svelte';
  import { CELLS } from '../../play/cells';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { OWN_TINT } from '../../room/teams';
  import { text } from '../../text/es';
  import BlockMap from './BlockMap.svelte';
  import Ranking from './Ranking.svelte';
  import Rope from './Rope.svelte';

  const CROWDS = [2, 6, Infinity];
  const BLOCKS_IN_LINE = 3;

  let { match, room }: { match: Match; room: Room } = $props();

  const given = $derived(CELLS.filter((cell) => match.board[cell]!.kind === 'given'));
  const total = $derived(CELLS.length - given.length);
  const rivals = $derived(
    match.ranking.flatMap((side) => {
      const team = room.teams.of(side.team);
      return !team || team.isMine ? [] : [{ ...side, tint: team.tint, name: team.name }];
    }),
  );
  const rows = $derived(
    match.ranking.map(({ team, points, forfeited }) => ({
      id: team,
      name: room.teams.of(team)?.name ?? '',
      tint: room.teams.of(team)?.tint ?? OWN_TINT,
      score: String(points),
      share: Math.min(1, points / shareBase),
      note: forfeited ? text.gaveUp : '',
    })),
  );
  const shareBase = $derived(
    room.mode === 'lines' ? BLOCKS_IN_LINE : Math.max(1, match.ranking[0]!.points),
  );
  const columns = $derived(CROWDS.findIndex((most) => rivals.length <= most) + 1);
</script>

{#if room.mode === 'duel'}
  <Rope {match} teams={room.teams} {given} />
{:else if room.mode === 'conquest' || room.mode === 'lines'}
  {#if room.mode === 'lines'}<BlockMap {match} teams={room.teams} />{/if}
  <Ranking {rows} />
{:else if room.mode === 'coop'}
  <ul class="mates" aria-label={text.team}>
    {#each room.teams.mates as { id, name, presence } (id)}
      <li class={{ away: presence !== 'online' }} style:--tint={room.teams.tintOfPlayer(id)}>
        {name}
        {#if presence !== 'online'}
          <small>{presence === 'gone' ? text.gaveUp : text.offline}</small>
        {/if}
      </li>
    {/each}
  </ul>
{:else}
  <ul class="boards" style:--columns={columns} aria-label={text.rivals}>
    {#each rivals as { team, solved, forfeited, eliminated, tint, name } (team)}
      <li
        class={{ away: forfeited || eliminated }}
        animate:flip={{ duration: 420, easing: cubicOut }}
        style:--tint={tint}
      >
        <MiniBoard {given} {solved} {tint} />
        <span class="name">{name}</span>
        <small>
          {#if forfeited}
            {text.gaveUp}
          {:else}
            {eliminated ? text.eliminated : `${solved.length} / ${total}`}
          {/if}
        </small>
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

  .boards {
    display: grid;
    grid-template-columns: repeat(var(--columns), calc((210 / var(--columns) + 4) * var(--u)));
    gap: calc((34 - 6 * var(--columns)) * var(--u));
  }

  .boards li {
    min-width: 0;
    text-align: right;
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

  .away {
    opacity: 0.45;
  }

  @media (max-aspect-ratio: 11/10) {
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

    .mates {
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      gap: calc(24 * var(--u));
    }
  }
</style>
