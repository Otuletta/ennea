<script lang="ts">
  import type { ChallengeView } from '@sudoku/model';

  import type { Challenge } from '../../challenge/challenge.svelte';
  import Frame from '../../components/Frame.svelte';
  import Pill from '../../components/Pill.svelte';
  import LevelKnot from '../../ropes/LevelKnot.svelte';
  import { challengeText } from '../../text';
  import AcceptPill from './AcceptPill.svelte';
  import Heading from './Heading.svelte';
  import ShareChallenge from './ShareChallenge.svelte';

  interface Props {
    challenge: Challenge;
    view: ChallengeView;
    onaccept: () => void;
    onlook: () => void;
  }

  let { challenge, view, onaccept, onlook }: Props = $props();

  const { level } = $derived(view.race.puzzle);
  const isLong = $derived(!challenge.isOver && challengeText.against(view.host).length > 16);
</script>

<Frame>
  {#snippet picture()}
    <div style:--lift={isLong ? 48 : undefined}>
      <LevelKnot level={challenge.isOver ? level : 'challenge'} alone />
    </div>
  {/snippet}

  {#if challenge.isOver}
    <Heading
      title={challengeText.own}
      detail={challengeText.invitation(level, view.race.elapsed)}
    />
  {:else}
    <Heading
      title={challengeText.against(view.host)}
      detail={challengeText.terms(level, view.race.elapsed)}
    />
  {/if}

  {#snippet actions()}
    {#if challenge.isOver}
      <ShareChallenge {challenge} race={view.race} />
    {:else}
      <AcceptPill {challenge} whole {onaccept} />
      <Pill whole onclick={onlook}>{challengeText.seeTimes}</Pill>
    {/if}
  {/snippet}
</Frame>
