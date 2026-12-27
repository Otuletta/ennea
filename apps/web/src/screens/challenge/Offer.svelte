<script lang="ts">
  import type { ChallengeView } from '@sudoku/model';

  import type { Challenge } from '../../challenge/challenge.svelte';
  import BigTime from '../../components/BigTime.svelte';
  import Facts from '../../components/Facts.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import SharePill from '../../components/SharePill.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { addressOf } from '../../navigation/router.svelte';
  import { tintOf } from '../../room/colors';
  import { OWN_COLOR } from '../../room/teams';
  import { LEVELS, challengeText, text, timeOf } from '../../text';
  import ShareChallenge from './ShareChallenge.svelte';

  interface Props {
    challenge: Challenge;
    view: ChallengeView;
    onaccept: () => void;
    onlook: () => void;
  }

  let { challenge, view, onaccept, onlook }: Props = $props();

  const isOwn = $derived(challenge.isOver);
  const host = $derived(isOwn ? challenge.own : view.runs.find(({ name }) => name === view.host));
  const facts = $derived([
    { value: LEVELS[view.race.puzzle.level], name: text.level },
    ...(host
      ? [
          { value: String(host.mistakes), name: text.mistakesStat(host.mistakes) },
          { value: String(host.hints), name: text.hintsStat(host.hints) },
        ]
      : []),
  ]);
</script>

<Page
  title={isOwn ? challengeText.own : challengeText.against(view.host)}
  detail={isOwn ? challengeText.invitation : challengeText.terms}
>
  <BigTime time={timeOf(view.race.elapsed)} color={tintOf(isOwn ? OWN_COLOR : 1)} />
  {#if layout.isStacked}<Facts {facts} />{/if}

  {#snippet actions()}
    {#if !layout.isStacked}<Facts class="lead" {facts} />{/if}
    {#if isOwn}
      {#if layout.isPhone}
        <SharePill
          main={false}
          copyLabel={text.copyLink}
          copied={() => addressOf({ screen: 'challenge', code: challenge.code })}
        />
      {/if}
      <Pill icon="medal" onclick={onlook}>{challengeText.times}</Pill>
      <ShareChallenge {challenge} race={view.race} />
    {:else}
      <Pill icon="medal" onclick={onlook}>{challengeText.seeTimes}</Pill>
      <Pill main icon="playing" onclick={onaccept}>
        {challenge.game ? text.continueGame : challengeText.accept}
      </Pill>
    {/if}
  {/snippet}
</Page>
