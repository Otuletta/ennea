<script lang="ts">
  import { account } from '../../account/account.svelte';
  import Pill from '../../components/Pill.svelte';
  import { rise } from '../../components/transitions';
  import { router } from '../../navigation/router.svelte';
  import { text } from '../../text/es';

  let { advice }: { advice: string } = $props();
</script>

<div class="gate" in:rise|global={{ delay: 120 }}>
  {#if account.isOffered}
    <h2>{text.needsAccount}</h2>
    <p>{advice}</p>
    <Pill large main onclick={() => router.signIn()}>{text.signIn}</Pill>
  {:else if account.status === 'failed'}
    <h2>{text.notConnected}</h2>
    <p>{text.notOpened}</p>
    <Pill large main onclick={() => account.load()}>{text.retry}</Pill>
  {:else}
    <h2>{text.noAccounts}</h2>
    <p>{text.onlineStaysOpen}</p>
  {/if}
</div>

<style>
  .gate {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 calc(80 * var(--u));
    text-align: center;
  }

  h2 {
    margin: 0;
    font-size: calc(52 * var(--u));
    font-weight: 300;
    line-height: 1.12;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  p {
    max-width: calc(400 * var(--u));
    margin: calc(18 * var(--u)) 0 calc(38 * var(--u));
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
    text-wrap: balance;
    color: var(--soft);
  }

  :global([data-layout~='phone']) {
    .gate {
      padding: 0 calc(28 * var(--u));
    }

    h2 {
      font-size: calc(42 * var(--u));
    }

    p {
      margin: calc(14 * var(--u)) 0 calc(28 * var(--u));
      font-size: max(14px, calc(20 * var(--u)));
    }
  }

  :global([data-layout~='phone']) .gate > :global(button) {
    padding: 0 calc(34 * var(--u));
  }
</style>
