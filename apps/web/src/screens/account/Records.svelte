<script lang="ts">
  import type { Level, Mode, RecordView } from '@sudoku/model';

  import { rise } from '../../components/transitions';
  import { MODES, clock, text } from '../../text/es';

  const MODE_TITLES = Object.entries({ solo: text.alone, ...MODES }) as [Mode | 'solo', string][];

  let { records, level }: { records: RecordView[] | null; level: Level } = $props();

  const rows = $derived(
    MODE_TITLES.map(([mode, title]) => ({
      mode,
      title,
      record: records?.find((record) => record.mode === mode && record.level === level),
    })),
  );
</script>

<ul aria-label={text.records}>
  {#each rows as { mode, title, record }, index (mode)}
    <li class={{ unplayed: !record }} in:rise|global={{ delay: 60 + index * 35 }}>
      <span class="mode">{title}</span>
      {#if record}
        <span class="won">{text.wins(record.won, record.played)}</span>
        <span class="best">{record.best === null ? '' : clock(record.best)}</span>
      {:else if records}
        <span class="won">{text.unplayed}</span>
      {/if}
    </li>
  {/each}
</ul>

<style>
  ul {
    position: absolute;
    inset: calc(14 * var(--u)) calc(48 * var(--u));
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr auto calc(104 * var(--u));
    align-items: center;
    column-gap: calc(12 * var(--u));
    border-bottom: 1px solid var(--hair);
  }

  li:last-child {
    border: 0;
  }

  .mode {
    font-size: calc(34 * var(--u));
    font-weight: 300;
    letter-spacing: -0.015em;
  }

  .won {
    font-size: max(13px, calc(19 * var(--u)));
    color: var(--soft);
  }

  .best {
    font-size: max(15px, calc(26 * var(--u)));
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  .unplayed .mode,
  .unplayed .won {
    color: var(--faint);
  }

  .unplayed .won {
    grid-column: 2 / -1;
    justify-self: end;
  }

  :global([data-layout~='phone']) {
    ul {
      inset: calc(6 * var(--u)) calc(28 * var(--u));
    }

    li {
      grid-template-columns: 1fr auto calc(64 * var(--u));
    }

    .mode {
      font-size: calc(28 * var(--u));
    }

    .won {
      font-size: max(12px, calc(17 * var(--u)));
    }

    .best {
      font-size: max(14px, calc(22 * var(--u)));
      font-weight: 600;
    }
  }
</style>
