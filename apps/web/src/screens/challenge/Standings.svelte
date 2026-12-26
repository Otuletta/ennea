<script lang="ts">
  import type { ChallengeView } from '@sudoku/model';

  import type { Challenge } from '../../challenge/challenge.svelte';
  import Frame from '../../components/Frame.svelte';
  import PersonRow from '../../components/PersonRow.svelte';
  import Pill from '../../components/Pill.svelte';
  import Side from '../../components/Side.svelte';
  import { OWN_COLOR } from '../../room/teams';
  import { challengeText, text, timeOf } from '../../text';
  import AcceptPill from './AcceptPill.svelte';
  import Heading from './Heading.svelte';
  import ShareChallenge from './ShareChallenge.svelte';

  interface Props {
    challenge: Challenge;
    view: ChallengeView;
    onaccept: () => void;
    onback: () => void;
  }

  let { challenge, view, onaccept, onback }: Props = $props();

  const others = $derived(view.runs.filter(({ isYours }) => !isYours));
  const rivals = $derived(others.filter(({ isWon }) => isWon));
  const heading = $derived.by(() => {
    const { own } = challenge;
    if (!own) {
      return {
        title: challengeText.against(view.host),
        detail: challenge.isOver ? challengeText.unsent : undefined,
      };
    }
    if (!own.isWon) {
      return { title: text.lost, detail: challengeText.runDetail(own, view.race.pace.length) };
    }
    const [best] = rivals;
    if (!best) return { title: challengeText.ahead, detail: challengeText.alone };
    const place = view.runs.indexOf(own) + 1;
    const margin = Math.abs(best.elapsed - own.elapsed);
    return place === 1
      ? { title: challengeText.ahead, detail: challengeText.won(margin, best.name) }
      : {
          title: challengeText.place(place, view.runs.length),
          detail: challengeText.beaten(margin, best.name),
        };
  });
</script>

<Frame>
  <Heading {...heading} />

  <Side>
    <ol aria-label={challengeText.standings}>
      {#each view.runs as run, index (index)}
        <li aria-current={run.isYours ? 'true' : undefined}>
          <PersonRow
            color={run.isYours ? OWN_COLOR : others.indexOf(run) + 1}
            name={run.isYours ? text.you : run.name}
            detail={challengeText.runDetail(run, view.race.pace.length)}
            strong={run.isYours}
          >
            <span class={{ first: index === 0 }}>{run.isWon ? timeOf(run.elapsed) : '–'}</span>
          </PersonRow>
        </li>
      {/each}
    </ol>
  </Side>

  {#snippet actions()}
    {#if challenge.isOver}
      <ShareChallenge {challenge} race={view.race} />
    {:else}
      <AcceptPill {challenge} {onaccept} />
      <Pill onclick={onback}>{text.back}</Pill>
    {/if}
  {/snippet}
</Frame>

<style>
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  span {
    font-size: 1.12em;
    letter-spacing: -0.02em;
  }

  .first {
    font-size: 1.6em;
  }
</style>
