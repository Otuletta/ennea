<script lang="ts" module>
  import type { Level } from '@sudoku/model';

  export interface LevelRecord {
    level: Level;
    best: string | null;
    details: string[];
  }
</script>

<script lang="ts">
  import Side from '../../components/Side.svelte';
  import { LEVELS } from '../../text';

  let { records, label }: { records: LevelRecord[]; label: string } = $props();
</script>

<Side>
  <ul aria-label={label}>
    {#each records as { level, best, details } (level)}
      <li>
        <span class="level">{LEVELS[level]}</span>
        <span class="detail">{details.join(', ')}</span>
        <span class="best">{best ?? '–'}</span>
      </li>
    {/each}
  </ul>
</Side>

<style>
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: grid;
    grid-template: 'level best' auto 'detail best' auto / minmax(0, 1fr) auto;
    align-content: center;
    column-gap: calc(16 * var(--u));
    height: max(56px, calc(108 * var(--u)));
    border-bottom: 1px solid var(--rule);
    line-height: 1.25;
  }

  li:last-child {
    border: 0;
  }

  .level {
    grid-area: level;
    font-size: max(16px, calc(32 * var(--u)));
  }

  .detail {
    grid-area: detail;
    color: var(--soft);
    font-size: max(13px, calc(21 * var(--u)));
  }

  .best {
    grid-area: best;
    align-self: center;
    font-size: max(20px, calc(50 * var(--u)));
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    li {
      height: max(56px, calc(70 * var(--u)));
    }

    .level {
      font-size: max(16px, calc(20 * var(--u)));
    }

    .detail {
      font-size: max(13px, calc(15 * var(--u)));
    }

    .best {
      font-size: calc(28 * var(--u));
    }
  }

  :global([data-layout~='turned']) li {
    height: max(46px, calc(54 * var(--u)));
  }
</style>
