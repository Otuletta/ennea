<script lang="ts">
  import type { Snippet } from 'svelte';

  import RopeEnd from '../ropes/RopeEnd.svelte';

  interface Props {
    color: number;
    name: string;
    detail?: string;
    share?: number;
    strong?: boolean;
    children?: Snippet;
  }

  let { color, name, detail, share, strong = false, children }: Props = $props();
</script>

<div class={['person', { strong }]}>
  <div class="end"><RopeEnd {color} width={20} height={58} /></div>
  <div class="who">
    <span class="name">{name}</span>
    {#if detail}<span class="detail">{detail}</span>{/if}
    {#if share !== undefined}
      <i style:width="{share * 100}%" style:background="var(--tint-{color % 16})"></i>
    {/if}
  </div>
  {#if children}<div class="aside">{@render children()}</div>{/if}
</div>

<style>
  .person {
    display: flex;
    align-items: center;
    gap: calc(24 * var(--u));
    height: max(56px, var(--row, calc(108 * var(--u))));
  }

  .end {
    flex: none;
  }

  .who {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }

  .name,
  .detail {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .name {
    font-size: max(16px, calc(34 * var(--u)));
    line-height: 1.2;
  }

  .detail {
    font-size: max(13px, calc(21 * var(--u)));
    line-height: 1.3;
    color: var(--soft);
  }

  .strong .name {
    color: var(--mine);
  }

  i {
    height: calc(12 * var(--u));
    margin-top: calc(9 * var(--u));
    border-radius: 999px;
  }

  .aside {
    display: flex;
    flex: none;
    align-items: center;
    gap: calc(10 * var(--u));
    font-size: max(17px, calc(34 * var(--u)));
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.01em;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .person {
      gap: calc(14 * var(--u));
      height: max(56px, var(--row, calc(74 * var(--u))));
    }

    .end {
      zoom: 0.74;
    }

    .name {
      font-size: max(16px, calc(21 * var(--u)));
    }

    .detail {
      font-size: max(13px, calc(15 * var(--u)));
    }

    i {
      height: calc(8 * var(--u));
      margin-top: calc(6 * var(--u));
    }

    .aside {
      font-size: max(16px, calc(21 * var(--u)));
    }
  }

  :global([data-layout~='turned']) .person {
    height: max(50px, calc(60 * var(--u)));
  }
</style>
