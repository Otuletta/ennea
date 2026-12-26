<script lang="ts">
  import type { Level, RecordView } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import { fetchRecords } from '../../account/api';
  import Frame from '../../components/Frame.svelte';
  import Picker from '../../components/Picker.svelte';
  import Pill from '../../components/Pill.svelte';
  import Title from '../../components/Title.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { bestScores } from '../../solo/best-scores.svelte';
  import { LEVELS, MODES, clock, numeral, text } from '../../text';
  import KnotRow, { type KnotRecord } from './KnotRow.svelte';

  const ORDER = Object.keys(LEVELS) as Level[];

  let mode = $state<RecordView['mode']>('solo');
  let records = $state.raw<RecordView[] | null>(null);
  let hasFailed = $state(false);

  const isMember = $derived(account.profile !== null);
  const isInLine = $derived(isMember || !layout.isStacked);
  const modes = $derived(
    Object.entries({ solo: text.alone, ...MODES }).map(([id, title]) => ({
      id: id as RecordView['mode'],
      title,
    })),
  );
  const played = $derived(records?.filter((record) => record.mode === mode) ?? []);
  const won = $derived(played.reduce((total, record) => total + record.won, 0));
  const detail = $derived.by(() => {
    if (hasFailed) return text.notOpened;
    if (!isMember) return account.status === 'loading' ? '' : text.bestScores;
    return records ? text.allWins(won, mode) : '';
  });
  const knots: KnotRecord[] = $derived(
    ORDER.map((level) => (isMember ? recordAt(level) : scoreAt(level))),
  );

  $effect(() => {
    if (isMember) load();
  });

  function load() {
    fetchRecords().then(
      (all) => {
        records = all;
        hasFailed = false;
      },
      () => (hasFailed = true),
    );
  }

  function recordAt(level: Level): KnotRecord {
    const record = played.find((record) => record.level === level);
    if (!record) return { level, best: null, details: records ? [text.unplayed] : [] };
    const { best, won, points } = record;
    return {
      level,
      best: best === null ? null : clock(best),
      details: [points !== null && text.points(points), text.wins(won, mode)].filter(
        (part) => part !== false,
      ),
    };
  }

  function scoreAt(level: Level): KnotRecord {
    const best = bestScores.of(level);
    return { level, best: best === null ? null : numeral(best), details: [] };
  }
</script>

{#snippet foot()}
  <div class="foot">
    <Title title={text.records} {detail} isAlert={hasFailed} />
    {#if isMember && !hasFailed}
      <div class="mode">
        <Picker toRight label={text.mode} items={modes} value={mode} onpick={(id) => (mode = id)} />
      </div>
    {:else if isInLine}
      {@render entrance()}
    {/if}
  </div>
{/snippet}

{#snippet entrance()}
  {#if !isMember && account.isOffered}
    <Pill main onclick={() => router.signIn()}>{text.signIn}</Pill>
  {/if}
{/snippet}

<Frame grounded>
  {#snippet picture()}<KnotRow {knots} label={text.records} />{/snippet}

  {#if !isInLine}{@render foot()}{/if}

  {#snippet actions()}
    {#if isInLine}{@render foot()}{:else}{@render entrance()}{/if}
  {/snippet}
</Frame>

<style>
  .foot {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: calc(16 * var(--u));
    width: 100%;
  }

  .mode {
    --trigger-size: max(16px, calc(30 * var(--u)));

    flex: none;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .mode {
    --trigger-size: max(15px, calc(20 * var(--u)));
  }
</style>
