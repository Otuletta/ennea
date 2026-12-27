<script lang="ts">
  import BarButton from '../../components/BarButton.svelte';
  import Board from '../../components/Board.svelte';
  import Clock from '../../components/Clock.svelte';
  import Pill from '../../components/Pill.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import Status from '../../components/Status.svelte';
  import Table from '../../components/Table.svelte';
  import TableTitle from '../../components/TableTitle.svelte';
  import type { Level } from '../../engine';
  import type { Replay } from '../../replay/replay.svelte';
  import { LEVELS, clock, text } from '../../text';
  import Review from '../review/Review.svelte';

  interface Props {
    level: Level;
    replay: Replay;
    onclose: () => void;
    onagain?: () => void;
  }

  let { level, replay, onclose, onagain }: Props = $props();

  const solved = $derived(replay.solvesOf(replay.track.id).length);
</script>

<Table>
  {#snippet corner()}
    <BarButton icon="close" label={text.leaveReview} onclick={onclose} />
  {/snippet}
  {#snippet title()}<TableTitle title={LEVELS[level]} />{/snippet}
  {#snippet time()}<Clock time={clock(Math.floor(replay.at / 1000))} />{/snippet}
  {#snippet status()}<Status>{text.progress(solved, replay.total)}</Status>{/snippet}
  {#snippet board()}
    <Board play={replay}>
      {#snippet layer()}<Sparks sparks={replay.sparks} />{/snippet}
    </Board>
  {/snippet}
  {#snippet review()}
    <Review {replay}>
      {#if onagain}<Pill onclick={onagain}>{text.playAnother}</Pill>{/if}
    </Review>
  {/snippet}
</Table>
