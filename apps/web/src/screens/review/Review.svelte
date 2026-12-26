<script lang="ts">
  import type { Snippet } from 'svelte';

  import type { Replay } from '../../replay/replay.svelte';
  import type { Solved } from '../../replay/track';
  import Moments from './Moments.svelte';
  import Playback from './Playback.svelte';
  import Timeline from './Timeline.svelte';

  interface Props {
    replay: Replay;
    authorOf?: (solve: Solved) => string;
    children?: Snippet;
  }

  let { replay, authorOf, children }: Props = $props();
</script>

<div class={['review', { lesson: replay.stall }]}>
  <Timeline {replay} />
  <div class="moments"><Moments {replay} {authorOf} /></div>
  {#if !replay.stall}
    <Playback {replay} />
    {#if children}<div class="more">{@render children()}</div>{/if}
  {/if}
</div>

<style>
  .review {
    display: flex;
    flex-direction: column;
    gap: calc(20 * var(--u));
  }

  .moments {
    min-height: 0;
  }

  .lesson .moments {
    min-height: calc(316 * var(--u));
  }

  .more {
    display: flex;
    gap: calc(12 * var(--u));
    margin-top: calc(-8 * var(--u));
  }

  .more > :global(button) {
    flex: 1 1 0;
    min-width: 0;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .review {
      gap: calc(12 * var(--u));
      padding: 0 calc(4 * var(--u));
    }

    .lesson .moments {
      min-height: calc(180 * var(--u));
    }

    .more {
      display: none;
    }
  }

  :global([data-layout~='turned']) {
    .review {
      gap: calc(6 * var(--u));
    }

    .review:not(.lesson) {
      height: calc(358 * var(--u));
    }

    .moments,
    .lesson .moments {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      scrollbar-width: none;
    }

    .more {
      display: none;
    }
  }
</style>
