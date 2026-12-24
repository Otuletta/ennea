<script lang="ts">
  import Pill from '../../components/Pill.svelte';
  import { rise } from '../../components/transitions';
  import { text } from '../../text/es';

  let { onenter }: { onenter: () => void } = $props();
</script>

<div class="guest" in:rise|global={{ delay: 120 }}>
  <p>{text.friendsNeedAccount}</p>
  <Pill onclick={onenter}>{text.signIn}</Pill>
</div>

<style>
  .guest {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: calc(20 * var(--u));
    max-width: calc(250 * var(--u));
  }

  p {
    margin: 0;
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.4;
    text-align: right;
    text-wrap: balance;
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .guest {
      flex: 1;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      max-width: none;
    }

    p {
      text-align: left;
    }
  }

  :global([data-layout~='upright']) .guest {
    margin-top: calc(18 * var(--u));
    padding: 0 calc(5 * var(--u)) 0 calc(15 * var(--u));
  }

  :global([data-layout~='turned']) {
    .guest {
      gap: calc(14 * var(--u));
      justify-self: end;
    }

    .guest > :global(button) {
      padding: 0 calc(14 * var(--u));
      font-size: 14px;
    }
  }
</style>
