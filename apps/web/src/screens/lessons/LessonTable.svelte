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
    detail?: string;
    task?: Snippet;
    progress: Snippet;
    status?: Snippet;
    notice?: Snippet;
    keys: Snippet;
    tools?: Snippet;
  }

  let { play, title: name, detail, task, progress, status, notice, keys, tools }: Props = $props();
</script>

<Table {keys} {tools} {task} {status} message={notice} time={progress}>
  {#snippet corner()}
    <BarButton
      icon="close"
      label={courseText.backToPath}
      onclick={() => router.go({ screen: 'course' })}
    />
  {/snippet}
  {#snippet title()}<TableTitle title={name} {detail} wraps />{/snippet}
  {#snippet board()}<Board {play} />{/snippet}
</Table>
