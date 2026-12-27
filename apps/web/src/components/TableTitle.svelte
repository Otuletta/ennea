<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    detail?: string;
    wraps?: boolean;
    children?: Snippet;
  }

  let { title, detail, wraps = false, children }: Props = $props();

  const longest = $derived(Math.max(...title.split(' ').map((word) => word.length)));
</script>

<div class={['lead', { wraps }]} style:--letters={title.length} style:--longest={longest}>
  {#if children}
    {@render children()}
  {:else}
    <h1>{title}</h1>
  {/if}
  {#if detail}<p>{detail}</p>{/if}
</div>

<style>
  .lead {
    --size: calc(min(78, 640 / var(--letters)) * var(--u));
    --trigger-size: var(--size);

    font-weight: 300;
    letter-spacing: -0.045em;
  }

  .lead > :global(.dropdown) {
    margin-left: -0.05em;
  }

  .lead > :global(.dropdown > button > span) {
    overflow: visible;
  }

  h1,
  p {
    margin: 0;
  }

  h1,
  .lead > :global(.dropdown > button > span) {
    --part: title;
  }

  h1 {
    width: fit-content;
    margin-left: -0.05em;
    font-size: var(--size);
    line-height: calc(78 * var(--u));
    white-space: nowrap;
  }

  .wraps {
    --size: calc(min(62, 620 / var(--longest)) * var(--u));

    & > h1 {
      line-height: 1.06;
      white-space: normal;
    }

    & > p {
      margin-top: calc(12 * var(--u));
    }
  }

  p {
    margin-top: calc(4 * var(--u));
    color: var(--soft);
    font-size: max(15px, calc(28 * var(--u)));
    font-weight: 450;
    line-height: 1.2;
    letter-spacing: 0;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .lead {
      --size: calc(min(38, 400 / var(--letters)) * var(--u));
    }

    h1 {
      line-height: calc(44 * var(--u));
    }

    p {
      display: none;
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .wraps {
    --size: calc(min(34, 600 / var(--letters)) * var(--u));

    & > h1 {
      line-height: calc(44 * var(--u));
      white-space: nowrap;
    }
  }

  :global([data-layout='tall']) .lead {
    --size: calc(min(48, 520 / var(--letters)) * var(--u));
  }

  :global([data-layout='tall']) .wraps {
    --size: calc(min(36, 600 / var(--letters)) * var(--u));
  }

  :global([data-layout~='turned']) {
    .lead {
      --size: calc(min(34, 330 / var(--letters)) * var(--u));
    }

    h1 {
      line-height: calc(40 * var(--u));
    }

    p {
      margin: 0;
      font-size: max(13px, calc(16 * var(--u)));
    }

    .wraps {
      --size: calc(min(28, 210 / var(--longest)) * var(--u));

      & > h1 {
        line-height: 1.1;
      }
    }
  }
</style>
