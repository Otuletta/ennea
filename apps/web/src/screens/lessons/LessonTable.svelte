<script lang="ts">
  import type { Snippet } from 'svelte';

  import Board from '../../components/Board.svelte';
  import Table from '../../components/Table.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import type { Play } from '../../play/play.svelte';
  import Loosening from '../../ropes/Loosening.svelte';
  import { courseText } from '../../text';

  interface Props {
    play: Play;
    title: string;
    summary?: string;
    task: string;
    loose: number;
    count: string;
    label?: string;
    notice?: Snippet;
    low: Snippet;
  }

  let { play, title, summary, task, loose, count, label = count, notice, low }: Props = $props();

  const SMALLEST_ROPE = 34;

  let ropeRoom = $state(SMALLEST_ROPE);

  const isTight = $derived(layout.isStacked && ropeRoom < SMALLEST_ROPE);

  const exit = {
    get label() {
      return courseText.backToPath;
    },
    act: () => router.go({ screen: 'course' }),
  };
</script>

{#snippet heading()}
  {#if !notice}<h1 style:--letters={title.length}>{title}</h1>{/if}
{/snippet}

{#snippet counter()}
  <span class="count" aria-hidden="true">{count}</span>
{/snippet}

<Table
  {exit}
  {low}
  corner={isTight ? counter : undefined}
  time={layout.isStacked ? heading : undefined}
  message={notice}
>
  {#snippet figures()}
    <div class="lesson">
      <div class={['knots', { tight: isTight }]} bind:clientHeight={ropeRoom}>
        <Loosening name="three" {loose} {label} />
      </div>
      {#if !notice}
        <div class="task">
          {#if !layout.isStacked}{@render heading()}{/if}
          <p>
            {#if summary}<span class="summary">{summary}{' '}</span>{/if}{task}
          </p>
        </div>
      {/if}
    </div>
  {/snippet}

  {#snippet board()}<Board {play} />{/snippet}
</Table>

<style>
  .lesson {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding-bottom: calc(18 * var(--u));
    container-type: size;
  }

  .knots {
    position: relative;
    flex: 0 1 calc(150 * var(--u));
    min-height: 0;
  }

  .knots > :global(.loosening) {
    --gap: calc(50vw - 746 * var(--u));

    position: absolute;
    top: calc(-14 * var(--u));
    right: calc(-24 * var(--u));
    height: calc(100% + 28 * var(--u));
    aspect-ratio: 640 / 200;
    mask-image: linear-gradient(to right, transparent, #000 clamp(0px, var(--gap), 90 * var(--u)));
  }

  .tight {
    opacity: 0;
  }

  .count {
    margin-right: calc(14 * var(--u));
    font-size: max(15px, calc(19 * var(--u)));
    font-variant-numeric: tabular-nums;
  }

  .task {
    flex: none;
    margin-top: calc(14 * var(--u));
  }

  @container (height < 30px) {
    .summary {
      display: none;
    }
  }

  h1,
  p {
    margin: 0;
  }

  h1 {
    font-size: calc(min(50, 820 / var(--letters)) * var(--u));
    line-height: 1.1;
    letter-spacing: -0.022em;
    white-space: nowrap;
  }

  p {
    margin-top: calc(8 * var(--u));
    font-size: max(13px, calc(21 * var(--u)));
    line-height: 1.32;
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .lesson {
      justify-content: center;
      gap: calc(6 * var(--u));
      padding: calc(8 * var(--u)) calc(8 * var(--u)) calc(10 * var(--u));
    }

    .knots {
      flex: 0 1 calc(78 * var(--u));
    }

    .knots > :global(.loosening) {
      top: -9%;
      right: auto;
      left: calc(-18 * var(--u));
      height: 118%;
      mask-image: none;
    }

    .task {
      margin: 0;
    }

    h1 {
      font-size: calc(min(32, 500 / var(--letters)) * var(--u));
    }

    p {
      margin: 0;
      font-size: max(13px, calc(16 * var(--u)));
      line-height: 1.3;
    }
  }

  :global([data-layout~='turned']) {
    .lesson {
      padding-bottom: calc(8 * var(--u));
    }

    .knots {
      flex-basis: calc(92 * var(--u));
      margin-top: calc(6 * var(--u));
    }

    .knots > :global(.loosening) {
      --gap: calc(50vw - 488 * var(--u));

      top: 0;
      right: calc(-8 * var(--u));
      height: 100%;
    }

    .task {
      margin-top: auto;
    }

    h1 {
      font-size: max(16px, calc(22 * var(--u)));
      white-space: normal;
      text-wrap: balance;
    }

    p {
      margin-top: calc(6 * var(--u));
      font-size: max(12.5px, calc(14.5 * var(--u)));
    }
  }
</style>
