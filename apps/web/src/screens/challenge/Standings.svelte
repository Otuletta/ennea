<script lang="ts">
  import type { ChallengeView } from '@sudoku/model';

  import type { Challenge } from '../../challenge/challenge.svelte';
  import Actions from '../../components/Actions.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import Scoreboard, { type ScoreboardRow } from '../../components/Scoreboard.svelte';
  import SharePill from '../../components/SharePill.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { addressOf, router } from '../../navigation/router.svelte';
  import { challengeText, timeOf } from '../../text/challenge';
  import { text } from '../../text/es';

  interface Props {
    challenge: Challenge;
    view: ChallengeView;
    onaccept: () => void;
  }

  let { challenge, view, onaccept }: Props = $props();

  const race = $derived(view.race);
  const level = $derived(race.puzzle.level);
  const url = $derived(addressOf({ screen: 'challenge', code: challenge.code }));
  const rows: ScoreboardRow[] = $derived(
    view.runs.map((run, index) => ({
      id: index,
      place: run.isWon ? index + 1 : null,
      name: run.isYours ? text.you : run.name,
      detail: challengeText.runDetail(run, race.pace.length),
      score: run.isWon ? timeOf(run.elapsed) : '',
      isYours: run.isYours,
    })),
  );
</script>

<Scene>
  {#snippet panel()}
    <Panel hero={challengeText.title} heroRole="heading">
      {#snippet label()}<span>{challengeText.by(view.host, level)}</span>{/snippet}
      <div>{challenge.isOver ? challengeText.invitation : challengeText.terms}</div>
    </Panel>
  {/snippet}

  {#snippet slab()}<Scoreboard {rows} label={challengeText.standings} />{/snippet}

  {#snippet deck()}
    <Actions>
      {#if challenge.isOver}
        <SharePill
          shareLabel={text.shareLink}
          copyLabel={text.copyLink}
          shared={() => ({ text: challengeText.share(level, race.elapsed), url })}
          copied={() => url}
        />
      {:else}
        <Pill large main onclick={onaccept}>
          {challenge.game ? text.continueGame : challengeText.accept}
        </Pill>
      {/if}
    </Actions>
  {/snippet}

  {#snippet corner()}
    <RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
    <ThemeButton />
  {/snippet}
</Scene>

<style>
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
