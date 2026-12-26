<script lang="ts">
  import type { Snippet } from 'svelte';

  import Frame from '../../components/Frame.svelte';
  import PrivacyLink from '../../components/PrivacyLink.svelte';
  import Title from '../../components/Title.svelte';
  import Entrance from '../../ropes/Entrance.svelte';
  import { text } from '../../text';

  interface Props {
    title?: string;
    detail: string;
    isAlert?: boolean;
    lift?: number;
    children?: Snippet;
  }

  let { title = text.account, detail, isAlert = false, lift = 0, children }: Props = $props();
</script>

<Frame>
  {#snippet picture()}<div style:--lift={lift}><Entrance /></div>{/snippet}
  {#snippet corner()}<div class="privacy"><PrivacyLink /></div>{/snippet}

  <Title {title} {detail} {isAlert} small />

  {#snippet actions()}
    <div class="ways">{@render children?.()}</div>
  {/snippet}
</Frame>

<style>
  .privacy {
    margin-right: calc(14 * var(--u));
  }

  .ways {
    display: grid;
    gap: calc(10 * var(--u));
    width: calc(400 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .privacy {
      margin-right: calc(10 * var(--u));
    }

    .ways {
      width: 100%;
    }
  }

  :global([data-layout~='turned']) .ways {
    gap: calc(7 * var(--u));
    width: calc(290 * var(--u));
  }
</style>
