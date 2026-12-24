<script lang="ts">
  import Message from '../../components/Message.svelte';
  import Pill from '../../components/Pill.svelte';
  import { layout } from '../../layout/layout.svelte';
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

{#snippet close()}<Pill onclick={() => replay.close()}>{text.close}</Pill>{/snippet}

{#if lesson}
  <Message title={lesson.title} body={lesson.body} children={layout.isPhone ? undefined : close} />
{:else if moments.length === 0}
  <p>{name ? text.noStallsOf(name) : text.noStalls}</p>
{:else}
  <MomentList title={name ? text.stallsOf(name) : text.stalls} {moments} tone="var(--amber)" />
{/if}

<style>
  p {
    margin: 0;
  }

  :global([data-layout~='phone']) p {
    padding: 0 calc(15 * var(--u));
    font-size: max(14px, calc(20 * var(--u)));
    color: var(--soft);
  }
</style>
