<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();

  let isLong = $state(false);
  let hasAbove = $state(false);
  let hasBelow = $state(false);

  function follow(side: HTMLElement) {
    const content = side.querySelector<HTMLElement>('.content')!;
    const look = () => {
      isLong = content.offsetHeight > side.clientHeight;
      hasAbove = side.scrollTop > 1;
      hasBelow = side.scrollTop + side.clientHeight < side.scrollHeight - 1;
    };
    const observer = new ResizeObserver(look);
    observer.observe(side);
    observer.observe(content);
    side.addEventListener('scroll', look, { passive: true });
    return () => {
      observer.disconnect();
      side.removeEventListener('scroll', look);
    };
  }
</script>

<div
  class={['side', { long: isLong, above: isLong && hasAbove, below: isLong && hasBelow }]}
  {@attach follow}
>
  <div class="content">{@render children()}</div>
</div>

<style>
  .side {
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
