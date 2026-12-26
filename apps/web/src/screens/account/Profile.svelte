<script lang="ts">
  import type { Profile } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import Frame from '../../components/Frame.svelte';
  import Pill from '../../components/Pill.svelte';
  import Title from '../../components/Title.svelte';
  import { today } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
  import Entrance from '../../ropes/Entrance.svelte';
  import { text } from '../../text';

  let { profile }: { profile: Profile } = $props();

  let isLeaving = $state(false);
  let isBusy = $state(false);
  let failed = $state(false);

  const streak = $derived(dailyRecord.streakOn(today()).length);
  const detail = $derived.by(() => {
    if (failed) return text.notOpened;
    return isLeaving ? text.deletesEverything : profile.email;
  });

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

<Frame>
  {#snippet picture()}<Entrance />{/snippet}

  <Title
    title={isLeaving ? text.deleteAccount : profile.name}
    {detail}
    isAlert={failed || isLeaving}
    small
  >
    {#if streak > 0 && !isLeaving}<p>{text.dailyStreak(streak)}</p>{/if}
  </Title>

  {#snippet actions()}
    {#if isLeaving}
      <Pill main disabled={isBusy} onclick={() => attempt(() => account.delete())}>
        {text.deleteForever}
      </Pill>
      <Pill disabled={isBusy} onclick={() => (isLeaving = false)}>{text.cancel}</Pill>
    {:else}
      <Pill disabled={isBusy} onclick={() => attempt(() => account.signOut())}>
        {text.signOut}
      </Pill>
      <Pill disabled={isBusy} onclick={() => (isLeaving = true)}>{text.deleteAccount}</Pill>
    {/if}
  {/snippet}
</Frame>

<style>
  p {
    margin: calc(6 * var(--u)) 0 0;
    font-size: max(14px, calc(25 * var(--u)));
    line-height: 1.35;
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) p {
    margin-top: 0;
    font-size: max(14px, calc(18 * var(--u)));
  }

  :global([data-layout~='turned']) p {
    font-size: max(13px, calc(16 * var(--u)));
  }
</style>
