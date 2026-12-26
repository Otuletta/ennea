<script lang="ts">
  import MiniBoard from '../../components/MiniBoard.svelte';
  import { layout } from '../../layout/layout.svelte';
  import type { Match } from '../../room/match.svelte';
  import type { Teams } from '../../room/teams';
  import { text } from '../../text/es';
  import Ailment from './powers/Ailment.svelte';

  let { match, teams, given }: { match: Match; teams: Teams; given: readonly number[] } = $props();

  const rival = $derived(teams.sides.find(({ isMine }) => !isMine));
  const foes = $derived(rival?.players.map(({ id }) => id) ?? []);
  const theirs = $derived(match.ranking.find(({ team }) => team === rival?.team));
  const me = $derived(teams.mates.length > 0 ? teams.mine?.name : text.you);
</script>

<div class="duel" style:--tint={rival?.tint} style:--pull={match.pull}>
  <div class="rival" data-players={foes.join(' ')}>
    <div class="board">
      <MiniBoard {given} solved={theirs?.solved ?? []} tint={rival?.tint} />
      <Ailment arsenal={match.arsenal} players={foes} />
    </div>
    <span class="name">{rival?.name}</span>
    <small>{(layout.name === 'wide' ? text.points : text.fewPoints)(theirs?.points ?? 0)}</small>
  </div>
  <div
    class="rope"
    role="meter"
    aria-label={text.rope}
    aria-valuemin={-100}
    aria-valuemax={100}
    aria-valuenow={Math.round(match.pull * 100)}
    aria-valuetext={text.lead(match.lead)}
  >
    <i class="theirs"></i><i class="ours"></i><i class="middle"></i><i class="knot"></i>
  </div>
  <span class="name mine">{me}</span>
</div>

<style>
  .duel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(16 * var(--u));
    width: calc(150 * var(--u));
    margin: auto 0;
    line-height: 1.3;
  }

  .rival {
    width: 100%;
    text-align: center;
  }

  .board {
    position: relative;
  }

  .name {
    display: block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(14px, calc(21 * var(--u)));
    font-weight: 600;
    color: var(--tint);
  }

  .rival .name {
    margin-top: calc(10 * var(--u));
  }

  small {
    display: block;
    font-size: max(11px, calc(16 * var(--u)));
    font-variant-numeric: tabular-nums;
    color: var(--soft);
  }

  .mine {
    color: var(--ink);
  }

  .rope {
    --at: calc(50% + var(--pull) * 50%);

    position: relative;
    width: calc(10 * var(--u));
    height: calc(330 * var(--u));
  }

  i {
    position: absolute;
    border-radius: calc(5 * var(--u));
    transition: inset 0.7s var(--bounce);
  }

  .theirs {
    inset: 0 0 calc(100% - var(--at));
    background: linear-gradient(transparent -40%, var(--tint));
  }

  .ours {
    inset: var(--at) 0 0;
    background: linear-gradient(var(--ink), transparent 140%);
  }

  .middle {
    inset: calc(50% - 1px) calc(-12 * var(--u)) auto;
    height: 2px;
    background: var(--rule);
  }

  .knot {
    inset: calc(var(--at) - 17 * var(--u)) auto auto calc(-12 * var(--u));
    width: calc(34 * var(--u));
    height: calc(34 * var(--u));
    border-radius: 50%;
    background: var(--lens);
    box-shadow: 0 calc(4 * var(--u)) calc(22 * var(--u)) var(--halo);
  }

  :global([data-layout='tall']) {
    .duel {
      flex: 1;
      flex-direction: row;
      width: auto;
      min-width: 0;
      margin: 0;
    }

    .rival {
      flex: none;
      width: calc(100 * var(--u));
    }

    .rope {
      flex: 1;
      width: auto;
      height: calc(10 * var(--u));
    }

    .theirs {
      inset: 0 calc(100% - var(--at)) 0 0;
      background: linear-gradient(90deg, transparent -40%, var(--tint));
    }

    .ours {
      inset: 0 0 0 var(--at);
      background: linear-gradient(90deg, var(--ink), transparent 140%);
    }

    .middle {
      inset: calc(-12 * var(--u)) auto calc(-12 * var(--u)) calc(50% - 1px);
      width: 2px;
      height: auto;
    }

    .knot {
      inset: calc(-12 * var(--u)) auto auto calc(var(--at) - 17 * var(--u));
    }

    .mine {
      flex: none;
      max-width: calc(110 * var(--u));
    }
  }

  :global([data-layout~='phone']) {
    .duel {
      flex-direction: row;
      gap: calc(16 * var(--u));
      width: auto;
      height: calc(66 * var(--u));
      margin: 0 calc(15 * var(--u)) calc(16 * var(--u));
    }

    .rival {
      display: grid;
      grid-template-columns: calc(60 * var(--u)) minmax(0, 1fr);
      flex: none;
      align-content: center;
      column-gap: calc(12 * var(--u));
      width: auto;
      max-width: 48%;
      text-align: left;
    }

    .board {
      grid-row: span 2;
    }

    .rival .name {
      align-self: end;
    }

    .rival .name {
      margin: 0;
    }

    .mine {
      flex: none;
      max-width: calc(110 * var(--u));
    }

    .rope {
      flex: 1;
      width: auto;
      height: calc(9 * var(--u));
    }

    .theirs {
      inset: 0 calc(100% - var(--at)) 0 0;
      background: linear-gradient(90deg, transparent -40%, var(--tint));
    }

    .ours {
      inset: 0 0 0 var(--at);
      background: linear-gradient(90deg, var(--ink), transparent 140%);
    }

    .middle {
      inset: calc(-9 * var(--u)) auto calc(-9 * var(--u)) calc(50% - 1px);
      width: 2px;
      height: auto;
    }

    .knot {
      inset: calc(-12 * var(--u)) auto auto calc(var(--at) - 16 * var(--u));
      width: calc(33 * var(--u));
      height: calc(33 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    .rival {
      max-width: 75%;
    }

    .duel {
      flex-wrap: wrap;
      justify-content: space-between;
      height: auto;
      margin-top: calc(14 * var(--u));
    }

    .rope {
      flex: 1 0 100%;
      order: 1;
      margin: calc(12 * var(--u)) 0 calc(16 * var(--u));
    }
  }
</style>
