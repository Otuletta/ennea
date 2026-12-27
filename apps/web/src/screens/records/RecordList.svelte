<script lang="ts" module>
  import type { Level } from '@sudoku/model';

  export interface LevelRecord {
    level: Level;
    points: string | null;
    time?: string | null;
    wins?: { amount: string; text: string } | null;
  }
</script>

<script lang="ts">
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { LEVELS, text } from '../../text';

  interface Props {
    records: LevelRecord[];
    label: string;
    winsColumn?: string;
  }

  let { records, label, winsColumn }: Props = $props();

  const isRich = $derived(winsColumn !== undefined);
</script>

<div class={['records', { rich: isRich }]}>
  {#if !layout.isStacked}
    <div class="row names" aria-hidden="true">
      <span>{text.level}</span>
      <span>{text.pointsColumn}</span>
      {#if isRich}
        <span>{text.timeColumn}</span>
        <span>{winsColumn}</span>
      {/if}
    </div>
  {/if}
  <ul aria-label={label}>
    {#each records as { level, points, time, wins }, index (level)}
      {const isPlayed = $derived(points !== null || Boolean(wins))}
      <li class={['row', { unplayed: !isPlayed }]} in:rise|global={{ delay: index * 35 }}>
        <span class="level">
          {LEVELS[level]}
          {#if layout.isStacked && isPlayed && wins}
            <small>{[time, wins.text].filter(Boolean).join(', ')}</small>
          {/if}
        </span>
        {#if isPlayed}
          <b>{points ?? '–'}</b>
          {#if isRich && !layout.isStacked}
            <em>{time ?? '–'}</em>
            <em class="wins">{wins?.amount}</em>
          {/if}
        {:else}
          <span class="none">{text.unplayed}</span>
        {/if}
      </li>
    {/each}
  </ul>
</div>

<style>
  .records {
    --columns: 1.5fr 1fr;

    position: absolute;
    top: calc(186 * var(--u));
    right: calc(56 * var(--u));
    bottom: var(--below, calc(40 * var(--u)));
    left: calc(56 * var(--u));
    display: flex;
    flex-direction: column;
  }

  .rich {
    --columns: 1.5fr 1fr 1fr 0.8fr;
  }

  ul {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .row {
    display: grid;
    flex: 1;
    grid-template-columns: var(--columns);
    align-items: center;
    min-height: 0;
    border-bottom: 1px solid var(--rule);
  }

  .row:last-child:not(.names) {
    border: 0;
  }

  .row > :nth-child(n + 2) {
    text-align: right;
  }

  .names {
    flex: none;
    height: calc(46 * var(--u));
    color: var(--soft);
    font-size: max(14px, calc(20 * var(--u)));
  }

  .level {
    font-size: calc(50 * var(--u));
    font-weight: 300;
    line-height: 1;
    letter-spacing: -0.04em;
    white-space: nowrap;
  }

  b {
    color: var(--figure);
    font-family: var(--figures);
    font-size: calc(66 * var(--u));
    line-height: 1;
  }

  em {
    font-size: calc(46 * var(--u));
    font-style: normal;
    font-weight: 300;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  .wins,
  .unplayed {
    color: var(--soft);
  }

  .none {
    grid-column: 2 / -1;
    font-size: max(15px, calc(24 * var(--u)));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .records {
      position: static;
      flex: 1;
      min-height: 0;
      margin-top: calc(10 * var(--u));
    }

    .row {
      grid-template-columns: minmax(0, 1fr) auto;
      column-gap: calc(14 * var(--u));
    }

    .level {
      font-size: max(17px, calc(21 * var(--u)));
      font-weight: 450;
      line-height: 1.2;
      letter-spacing: 0;
    }

    small {
      display: block;
      margin-top: calc(2 * var(--u));
      color: var(--soft);
      font-size: max(13px, calc(15 * var(--u)));
    }

    b {
      font-size: calc(42 * var(--u));
    }

    .none {
      font-size: max(14px, calc(16.5 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .records {
      position: static;
      flex: 1;
      min-height: 0;
    }

    .names {
      height: calc(24 * var(--u));
      font-size: max(12px, calc(13 * var(--u)));
    }

    .level {
      font-size: calc(23 * var(--u));
    }

    b {
      font-size: calc(30 * var(--u));
    }

    em {
      font-size: calc(22 * var(--u));
    }

    .none {
      font-size: max(13px, calc(14.5 * var(--u)));
    }
  }
</style>
