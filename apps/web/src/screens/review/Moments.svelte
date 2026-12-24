<script lang="ts">
  import Message from '../../components/Message.svelte';
  import Pill from '../../components/Pill.svelte';
  import type { Replay } from '../../replay/replay.svelte';
  import { clock, duration, text } from '../../text/es';
  import { explain, techniqueName } from '../../text/lessons';
  import MomentList from './MomentList.svelte';

  let { replay }: { replay: Replay } = $props();

  const lesson = $derived(replay.hint ? explain(replay.hint) : null);
  const name = $derived(replay.track.name);
  const moments = $derived(
    replay.track.stalls
      .toSorted((a, b) => a.at - b.at)
      .map((stall) => ({
        at: stall.at,
        title: techniqueName(stall.missed.technique),
        detail: text.stalled(clock(Math.floor(stall.at / 1000)), duration(stall.lasted)),
        open: () => replay.study(stall),
      })),
  );
</script>

{#if lesson}
  <Message title={lesson.title} body={lesson.body}>
    <Pill onclick={() => replay.seek(replay.at)}>{text.close}</Pill>
  </Message>
{:else if moments.length === 0}
  <div>{name ? text.noStallsOf(name) : text.noStalls}</div>
{:else}
  <MomentList title={name ? text.stallsOf(name) : text.stalls} {moments} tone="var(--amber)" />
{/if}
