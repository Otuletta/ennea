<script lang="ts">
  import { account } from '../../account/account.svelte';
  import Crowd from '../../components/Crowd.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import Stage from '../../components/Stage.svelte';
  import type { Figure } from '../../components/lineup';
  import { router } from '../../navigation/router.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { tintOf } from '../../room/colors';
  import { OWN_COLOR } from '../../room/teams';
  import { text } from '../../text';

  let { advice }: { advice: string } = $props();

  const detail = $derived.by(() => {
    if (account.isOffered) return advice;
    if (account.status === 'loading') return '';
    return account.status === 'failed'
      ? text.notOpened
      : `${text.noAccounts}. ${text.onlineStaysOpen}`;
  });
  const seats: Figure[] = $derived(
    Array.from({ length: layout.isStacked ? 4 : 5 }, (_, seat) =>
      seat === 0
        ? { glyph: '1', color: tintOf(OWN_COLOR) }
        : { glyph: String(seat + 1), look: 'dashed' },
    ),
  );
</script>

<Page title={text.friends} {detail}>
  <Stage at={580}>
    <Crowd figures={seats} wide={[1328, 340]} stacked={[316, 180]} rows={2} />
    {#snippet under()}
      {#if !layout.isStacked}<b>{text.you}</b><span>{text.seatsForFriends}</span>{/if}
    {/snippet}
  </Stage>

  {#snippet actions()}
    <Pill icon="online" onclick={() => router.go({ screen: 'online' })}>
      {text.playWithoutAccount}
    </Pill>
    {#if account.isOffered}
      <Pill main icon="person" onclick={() => router.signIn()}>{text.signIn}</Pill>
    {:else if account.status === 'failed'}
      <Pill main icon="replay" onclick={() => account.load()}>{text.tryAgain}</Pill>
    {/if}
  {/snippet}
</Page>

<style>
  b {
    color: var(--ink);
    font-size: max(17px, calc(28 * var(--u)));
    font-weight: 600;
    line-height: 1.25;
  }
</style>
