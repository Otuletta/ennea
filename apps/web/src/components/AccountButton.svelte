<script lang="ts">
  import { account } from '../account/account.svelte';
  import { router } from '../navigation/router.svelte';
  import { text } from '../text/es';
  import RoundButton from './RoundButton.svelte';
</script>

{#if account.isOffered}
  <RoundButton
    icon="person"
    label={account.profile ? text.account : text.signIn}
    onclick={() => router.go({ screen: 'account' })}
  />
{/if}
