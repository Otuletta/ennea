<script lang="ts" module>
  export interface ScoreboardRow {
    id: string | number;
    place: number | null;
    name: string;
    detail: string;
    score: string;
    isYours: boolean;
  }
</script>

<script lang="ts">
  import { rise } from './transitions';

  let { rows, label }: { rows: ScoreboardRow[]; label: string } = $props();
</script>

<ol aria-label={label}>
  {#each rows as { id, place, name, detail, score, isYours }, index (id)}
    <li
      class={{ yours: isYours, first: place === 1 }}
      aria-current={isYours ? 'true' : undefined}
      in:rise|global={{ delay: Math.min(index, 8) * 35 }}
    >
      <span class="place">{place ?? '–'}</span>
      <span class="who">
        <span class="name">{name}</span>
        {#if detail}<small>{detail}</small>{/if}
      </span>
      <span class="score">{score}</span>
    </li>
  {/each}
</ol>

<style>
  ol {
    position: absolute;
    inset: 0;
    margin: 0;
    padding: calc(20 * var(--u));
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    list-style: none;
  }

  li {
    display: flex;
    align-items: center;
    gap: calc(20 * var(--u));
    min-height: max(52px, calc(92 * var(--u)));
    padding: 0 calc(28 * var(--u));
    border-radius: calc(34 * var(--u));
  }

  .yours {
    background: var(--chip);
  }

  .place {
    flex: none;
    width: 1.3em;
    font-size: calc(44 * var(--u));
    font-weight: 250;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    color: var(--soft);
  }

  .first .place {
    font-weight: 400;
    color: var(--ink);
  }

  .who {
    flex: 1;
    min-width: 0;
  }

  .name {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(17px, calc(29 * var(--u)));
    line-height: 1.25;
  }

  .yours .name {
    font-weight: 550;
  }

  small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.3;
    color: var(--soft);
  }

  .score {
    flex: none;
    font-size: max(17px, calc(29 * var(--u)));
    font-weight: 450;
    font-variant-numeric: tabular-nums;
  }

  :global([data-layout~='phone']) {
    ol {
      padding: calc(12 * var(--u));
    }

    li {
      gap: calc(14 * var(--u));
      padding: 0 calc(18 * var(--u));
      border-radius: calc(24 * var(--u));
    }
  }
</style>
