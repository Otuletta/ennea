<script lang="ts">
  import Message from '../../components/Message.svelte';
  import Pill from '../../components/Pill.svelte';
  import { layout } from '../../layout/layout.svelte';
  import type { Moment } from '../../replay/moments';
  import type { Replay } from '../../replay/replay.svelte';
  import type { Solved } from '../../replay/track';
  import { clock, duration, text } from '../../text/es';
  import { explain, techniqueName } from '../../text/lessons';
  import MomentList from './MomentList.svelte';

  interface Props {
    replay: Replay;
    authorOf?: (solve: Solved) => string;
  }

  let { replay, authorOf = () => '' }: Props = $props();

  const lesson = $derived(replay.hint ? explain(replay.hint) : null);
  const name = $derived(replay.track.name);
  const rows = $derived(
    replay.moments.map((moment) => ({
      moment,
      ...describe(moment),
      isCurrent: moment === replay.moment,
      open: () => replay.visit(moment),
    })),
  );

  function describe(moment: Moment): { title: string; detail: string } {
    const time = clock(Math.floor(moment.at / 1000));
    if (moment.kind === 'stall') {
      const { missed, lasted } = moment.stall;
      return {
        title: techniqueName(missed.technique),
        detail: text.stalled(time, duration(lasted)),
      };
    }
    const { solve } = moment;
    const technique = solve.award ? techniqueName(solve.award.technique) : '';
    return {
      title: moment.kind === 'turn' ? text.turningPoint : technique,
      detail: solve.award ? text.move(solve.award, authorOf(solve), time) : time,
    };
  }
</script>

{#snippet close()}<Pill onclick={() => replay.close()}>{text.close}</Pill>{/snippet}

{#if lesson}
  <Message title={lesson.title} body={lesson.body} children={layout.isPhone ? undefined : close} />
{:else if rows.length === 0}
  <p>{name ? text.noMomentsOf(name) : text.noMoments}</p>
{:else}
  <MomentList title={name ? text.momentsOf(name) : text.moments} {rows} />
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
