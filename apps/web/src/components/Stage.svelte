<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    at: number;
    children: Snippet;
    under?: Snippet;
  }

  let { at, children, under }: Props = $props();
</script>

<div class="stage" style:--at={at}>
  <div class="stand">{@render children()}</div>
  <i></i>
  {#if under}<div class="under">{@render under()}</div>{/if}
</div>

<style>
  .stand,
  i,
  .under {
    position: absolute;
    right: calc(56 * var(--u));
    left: calc(56 * var(--u));
  }

  .stand {
    bottom: calc((900 - var(--at)) * var(--u));
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
  }

  i {
    top: calc(var(--at) * var(--u));
    height: calc(2 * var(--u));
    border-radius: 9px;
    background: var(--line, var(--rule));
  }

  .under {
    top: calc((var(--at) + 30) * var(--u));
    display: flex;
    justify-content: space-between;
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .stage {
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: center;
      min-height: 0;
      padding-top: calc(12 * var(--u));
    }

    .stand,
    .under {
      position: static;
    }

    .stand {
      flex: 0 1 auto;
      flex-direction: column;
      align-items: center;
      gap: calc(34 * var(--u));
      min-height: 0;
    }

    i {
      display: none;
    }

    .under {
      flex: none;
      margin-top: calc(22 * var(--u));
      font-size: max(14px, calc(16.5 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .stage {
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: flex-end;
      min-height: 0;
    }

    .stand,
    i,
    .under {
      position: static;
    }

    i {
      flex: none;
      height: max(1px, calc(1.5 * var(--u)));
    }

    .under {
      flex: none;
      min-height: calc(40 * var(--u));
      padding-top: calc(8 * var(--u));
      font-size: max(12.5px, calc(14.5 * var(--u)));
      line-height: 1.3;
    }
  }
</style>
