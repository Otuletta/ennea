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
  <div class="shared">
    {#if room.mode === 'lines'}<BlockMap {match} teams={room.teams} />{/if}
    <Ranking {rows} />
  </div>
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
  <ul
    class={['boards', { crowd: rivals.length > 3 }]}
    style:--columns={columns}
    aria-label={text.rivals}
  >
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
      grid-template: 1fr 1fr / calc(60 * var(--u)) minmax(0, 1fr);
      align-self: start;
      column-gap: calc(12 * var(--u));
      text-align: left;
    }

    .boards li > :global(svg) {
      grid-row: span 2;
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

    .crowd li {
      display: block;
      text-align: center;
    }

    .crowd .name {
      margin-top: calc(3 * var(--u));
      font-size: max(10px, calc(15 * var(--u)));
    }

    .crowd small {
      display: none;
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
  }

  @media (max-height: 320px) {
    :global([data-layout~='turned']) .boards.crowd {
      grid-template-columns: repeat(7, minmax(0, 1fr));
    }
  }
</style>
