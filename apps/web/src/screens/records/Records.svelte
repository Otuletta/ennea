<script lang="ts">
  import type { Level, RecordView } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import { fetchRecords } from '../../account/api';
  import Page from '../../components/Page.svelte';
  import Picker from '../../components/Picker.svelte';
  import Pill from '../../components/Pill.svelte';
  import { router } from '../../navigation/router.svelte';
  import { bestScores } from '../../solo/best-scores.svelte';
  import { LEVELS, MODES, clock, numeral, text } from '../../text';
  import RecordList, { type LevelRecord } from './RecordList.svelte';

  const ORDER = Object.keys(LEVELS) as Level[];

  let mode = $state<RecordView['mode']>('solo');
  let records = $state.raw<RecordView[] | null>(null);
  let hasFailed = $state(false);

  const isMember = $derived(account.profile !== null);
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
  const levels: LevelRecord[] = $derived(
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

  function recordAt(level: Level): LevelRecord {
    const record = played.find((record) => record.level === level);
    if (!record) return { level, points: null, wins: null };
    const { best, won, points } = record;
    return {
      level,
      points: points === null ? null : numeral(points),
      time: best === null ? null : clock(best),
      wins: { amount: numeral(won), text: text.wins(won, mode) },
    };
  }

  function scoreAt(level: Level): LevelRecord {
    const best = bestScores.of(level);
    return { level, points: best === null ? null : numeral(best) };
  }
</script>

<div class={{ guest: !isMember }}>
  <Page title={text.records} {detail} isAlert={hasFailed}>
    {#snippet aside()}
      {#if isMember && !hasFailed}
        <div class="mode">
          <Picker
            toRight
            label={text.mode}
            items={modes}
            value={mode}
            onpick={(id) => (mode = id)}
          />
        </div>
      {/if}
    {/snippet}

    {#if !hasFailed}
      <RecordList
        records={levels}
        label={text.records}
        winsColumn={isMember ? text.winsColumn(mode) : undefined}
      />
    {/if}

    {#snippet actions()}
      {#if hasFailed}
        <Pill main icon="replay" onclick={load}>{text.tryAgain}</Pill>
      {:else if !isMember && account.isOffered}
        <Pill main icon="person" onclick={() => router.signIn()}>{text.signIn}</Pill>
      {/if}
    {/snippet}
  </Page>
</div>

<style>
  .guest {
    --below: calc(182 * var(--u));
  }

  .mode {
    --trigger-size: max(16px, calc(22 * var(--u)));

    align-self: center;
  }

  .mode > :global(.dropdown > button) {
    height: max(44px, calc(64 * var(--u)));
    padding: 0 calc(22 * var(--u)) 0 calc(30 * var(--u));
    border-radius: 999px;
    background: var(--chip);
    font-weight: 500;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .mode {
    --trigger-size: max(15px, calc(17 * var(--u)));

    & > :global(.dropdown > button) {
      height: max(44px, calc(50 * var(--u)));
      padding: 0 calc(12 * var(--u)) 0 calc(18 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .mode {
    order: -1;
    margin-left: auto;
  }
</style>
