<script lang="ts">
  import type { Level, Profile, RecordView } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import { fetchRecords } from '../../account/api';
  import Actions from '../../components/Actions.svelte';
  import NameField from '../../components/NameField.svelte';
  import Options from '../../components/Options.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import PrivacyLink from '../../components/PrivacyLink.svelte';
  import Scene from '../../components/Scene.svelte';
  import { today } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
  import { LEVELS, text } from '../../text/es';
  import AccountCorner from './AccountCorner.svelte';
  import Records from './Records.svelte';

  let { profile }: { profile: Profile } = $props();

  let records = $state.raw<RecordView[] | null>(null);
  let picked = $state<Level | null>(null);
  let isLeaving = $state(false);
  let isBusy = $state(false);
  let failed = $state(false);

  const streak = $derived(dailyRecord.streakOn(today()).length);
  const level = $derived(picked ?? favourite(records ?? []));

  $effect(() => {
    fetchRecords().then(
      (all) => (records = all),
      () => (failed = true),
    );
  });

  function favourite(all: RecordView[]): Level {
    const timesAt = (id: Level) =>
      all.reduce((total, record) => (record.level === id ? total + record.played : total), 0);
    const levels = Object.keys(LEVELS) as Level[];
    return levels.reduce((best, id) => (timesAt(id) > timesAt(best) ? id : best), 'medium');
  }

  async function attempt(work: () => Promise<void>) {
    isBusy = true;
    failed = false;
    try {
      await work();
    } catch {
      failed = true;
      isBusy = false;
    }
  }
</script>

<Scene fluid>
  {#snippet panel()}
    <Panel hero={text.account} size="large">
      {#if failed}
        <div role="alert">{text.notOpened}</div>
      {:else if isLeaving}
        <div role="alert">{text.deletesEverything}</div>
      {:else}
        <div class="email">{profile.email}</div>
        {#if streak > 0}<div>{text.dailyStreak(streak)}</div>{/if}
      {/if}
      <PrivacyLink />
      {#snippet beside()}<NameField />{/snippet}
    </Panel>
  {/snippet}

  {#snippet strip()}
    <Options label={text.level} options={LEVELS} value={level} onpick={(id) => (picked = id)} />
  {/snippet}

  {#snippet slab()}<Records {records} {level} />{/snippet}

  {#snippet deck()}
    {#key isLeaving}
      <Actions>
        {#if isLeaving}
          <Pill large disabled={isBusy} onclick={() => (isLeaving = false)}>{text.cancel}</Pill>
          <Pill large main disabled={isBusy} onclick={() => attempt(() => account.delete())}>
            {text.deleteForever}
          </Pill>
        {:else}
          <Pill large disabled={isBusy} onclick={() => (isLeaving = true)}>
            {text.deleteAccount}
          </Pill>
          <Pill large disabled={isBusy} onclick={() => attempt(() => account.signOut())}>
            {text.signOut}
          </Pill>
        {/if}
      </Actions>
    {/key}
  {/snippet}

  {#snippet corner()}<AccountCorner />{/snippet}
</Scene>

<style>
  .email {
    overflow-wrap: anywhere;
  }
</style>
