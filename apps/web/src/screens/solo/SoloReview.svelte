<script lang="ts">
  import BarButton from '../../components/BarButton.svelte';
  import Board from '../../components/Board.svelte';
  import Clock from '../../components/Clock.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import Status from '../../components/Status.svelte';
  import Table from '../../components/Table.svelte';
  import TableTitle from '../../components/TableTitle.svelte';
  import type { Level } from '../../engine';
  import type { Replay } from '../../replay/replay.svelte';
  import { LEVELS, text, timeOf } from '../../text';
  import Moments from '../review/Moments.svelte';
  import Timeline from '../review/Timeline.svelte';

  let { level, replay, onclose }: { level: Level; replay: Replay; onclose: () => void } = $props();

  const solved = $derived(replay.solvesOf(replay.track.id).length);

  function closeWithEscape(event: KeyboardEvent) {
    if (event.key === 'Escape') onclose();
  }
</script>

<svelte:window onkeydown={closeWithEscape} />

<Table>
  {#snippet corner()}
    <BarButton icon="close" label={text.leaveReview} onclick={onclose} />
  {/snippet}
  {#snippet title()}<TableTitle title={text.replay} detail={LEVELS[level]} />{/snippet}
  {#snippet time()}<Clock time={timeOf(replay.at)} />{/snippet}
  {#snippet status()}<Status>{text.solvedOf(solved, replay.total)}</Status>{/snippet}
  {#snippet board()}
    <Board play={replay}>
      {#snippet layer()}<Sparks sparks={replay.sparks} />{/snippet}
    </Board>
  {/snippet}
  {#snippet keys()}<Timeline {replay} />{/snippet}
  {#snippet review()}<Moments {replay} />{/snippet}
</Table>
