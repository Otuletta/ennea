<script lang="ts">
  import type { Snippet } from 'svelte';

  import { Edges } from './edges.svelte';

  let { children }: { children: Snippet } = $props();

  const edges = new Edges();
</script>

<div
  class={['side', { long: edges.isLong, above: edges.hasAbove, below: edges.hasBelow }]}
  {@attach edges.follow}
>
  <div class="content">{@render children()}</div>
</div>

<style>
  .side {
    --part: side;
    --fade: calc(40 * var(--u));

    position: absolute;
    top: 24px;
    right: calc(-26 * var(--u));
    bottom: 24px;
    display: flex;
    flex-direction: column;
    width: calc(736 * var(--u));
    padding: 0 calc(26 * var(--u)) 0 calc(10 * var(--u));
  }

  .long {
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    mask-image: linear-gradient(
      to bottom,
      transparent,
      #000 var(--upper, 0px),
      #000 calc(100% - var(--lower, 0px)),
      transparent
    );
  }

  .above {
    --upper: var(--fade);
  }

  .below {
    --lower: var(--fade);
  }

  .content {
    margin: auto 0;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .side {
      --fade: calc(28 * var(--u));

      position: static;
      order: -1;
      flex: 1 1 0;
      width: auto;
      min-height: 0;
      padding: 0 calc(10 * var(--u));
      margin: calc(10 * var(--u)) calc(-10 * var(--u)) calc(14 * var(--u));
    }

    .content {
      margin: 0;
    }
  }

  :global([data-layout~='turned']) .side {
    --fade: calc(24 * var(--u));

    top: calc(12 * var(--u));
    right: calc(-10 * var(--u));
    bottom: calc(12 * var(--u));
    width: calc(388 * var(--u));
    padding: 0 calc(10 * var(--u));
  }
</style>
