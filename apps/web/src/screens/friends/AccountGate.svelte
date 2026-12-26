<script lang="ts">
  import { account } from '../../account/account.svelte';
  import Frame from '../../components/Frame.svelte';
  import Pill from '../../components/Pill.svelte';
  import Title from '../../components/Title.svelte';
  import { router } from '../../navigation/router.svelte';
  import Entrance from '../../ropes/Entrance.svelte';
  import { text } from '../../text';

  let { advice }: { advice: string } = $props();

  const detail = $derived.by(() => {
    if (account.isOffered) return advice;
    if (account.status === 'loading') return '';
    return account.status === 'failed'
      ? text.notOpened
      : `${text.noAccounts}. ${text.onlineStaysOpen}`;
  });
</script>

<Frame>
  {#snippet picture()}<Entrance />{/snippet}

  <Title title={text.friends} {detail} small />

  {#snippet actions()}
    {#if account.isOffered}
      <Pill main onclick={() => router.signIn()}>{text.signIn}</Pill>
    {:else if account.status === 'failed'}
      <Pill main onclick={() => account.load()}>{text.tryAgain}</Pill>
    {/if}
  {/snippet}
</Frame>
