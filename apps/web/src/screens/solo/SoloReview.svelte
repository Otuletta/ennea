<script lang="ts">
  import Board from '../../components/Board.svelte';
  import Clock from '../../components/Clock.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import Status from '../../components/Status.svelte';
  import Table from '../../components/Table.svelte';
  import type { Level } from '../../engine';
  import type { Replay } from '../../replay/replay.svelte';
  import Loosening from '../../ropes/Loosening.svelte';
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
    <RoundButton icon="close" label={text.leaveReview} onclick={onclose} />
  {/snippet}
  {#snippet rope()}
    <Loosening name="loosening-{level}" loose={solved / replay.total} />
  {/snippet}
  {#snippet time()}<Clock time={clock(Math.floor(replay.at / 1000))} />{/snippet}
  {#snippet status()}
    <Status>{LEVELS[level]}</Status>
    <Status>{text.progress(solved, replay.total)}</Status>
  {/snippet}
  {#snippet board()}
    <Board play={replay}>
      {#snippet layer()}<Sparks sparks={replay.sparks} />{/snippet}
    </Board>
  {/snippet}
  {#snippet low()}
    <Review {replay}>
      {#if onagain}<Pill onclick={onagain}>{text.playAnother}</Pill>{/if}
    </Review>
  {/snippet}
</Table>
