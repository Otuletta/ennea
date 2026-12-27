<script lang="ts">
  import type { Snippet } from 'svelte';

  import BarButton from '../../components/BarButton.svelte';
  import Board from '../../components/Board.svelte';
  import Table from '../../components/Table.svelte';
  import TableTitle from '../../components/TableTitle.svelte';
  import { router } from '../../navigation/router.svelte';
  import type { Play } from '../../play/play.svelte';
  import { courseText } from '../../text';

  interface Props {
    play: Play;
    title: string;
    summary?: string;
    task: string;
    done: number;
    count: string;
    label?: string;
    notice?: Snippet;
    keys: Snippet;
    tools?: Snippet;
  }

  let {
    play,
    title: name,
    summary,
    task,
    done,
    count,
    label = count,
    notice,
    keys,
    tools,
  }: Props = $props();
</script>

{#snippet about()}
  <p>
    {#if !notice}
      {#if summary}<span>{summary}{' '}</span>{/if}{task}
    {/if}
  </p>
{/snippet}

<Table {keys} {tools} message={notice} task={about}>
  {#snippet corner()}
    <BarButton
      icon="back"
      label={courseText.backToPath}
      onclick={() => router.go({ screen: 'course' })}
    />
  {/snippet}

  {#snippet title()}<TableTitle title={name} />{/snippet}

  {#snippet time()}
    <div class="count" role="img" aria-label={label}>
      {count}
      <i><i style:width="{done * 100}%"></i></i>
    </div>
  {/snippet}

  {#snippet board()}<Board {play} />{/snippet}
</Table>

<style>
  p {
    margin: 0;
    font-size: max(14px, calc(23 * var(--u)));
    line-height: 1.38;
    text-wrap: pretty;
  }

  .count {
    display: flex;
    align-items: center;
    gap: 0.6em;
    font-size: max(15px, calc(26 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1.3;
    white-space: nowrap;
  }

  .count > i {
    width: calc(120 * var(--u));
    height: calc(6 * var(--u));
    overflow: hidden;
    border-radius: 9px;
    background: var(--rule);
  }

  i > i {
    display: block;
    height: 100%;
    border-radius: 9px;
    background: var(--accent);
    transition: width 0.5s var(--glide);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    p {
      font-size: max(13px, calc(16 * var(--u)));
      line-height: 1.28;
    }

    .count {
      font-size: max(14px, calc(17 * var(--u)));
    }

    .count > i {
      width: calc(56 * var(--u));
      height: calc(5 * var(--u));
    }
  }

  :global([data-layout~='turned']) p {
    font-size: max(12.5px, calc(14.5 * var(--u)));
  }
</style>
