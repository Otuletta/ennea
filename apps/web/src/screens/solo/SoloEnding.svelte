<script lang="ts">
  import type { Snippet } from 'svelte';

  import { RacedGame } from '../../challenge/raced-game.svelte';
  import Frame from '../../components/Frame.svelte';
  import Pill from '../../components/Pill.svelte';
  import Finish from '../../components/Finish.svelte';
  import { monthOf } from '../../daily/calendar';
  import { DailyGame } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import { router } from '../../navigation/router.svelte';
  import type { Opening } from '../../room/opening.svelte';
  import FreeRope from '../../ropes/FreeRope.svelte';
  import LevelKnot from '../../ropes/LevelKnot.svelte';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { challengeText, clock, dailyText, text } from '../../text';
  import Title from '../../components/Title.svelte';
  import ShareResult from './ShareResult.svelte';

  interface Props {
    game: SoloGame;
    opening: Opening;
    onward?: Snippet;
    onreview: () => void;
    onchallenge: () => void;
    onagain: () => void;
    onretry: () => void;
  }

  let { game, opening, onward, onreview, onchallenge, onagain, onretry }: Props = $props();

  const daily = $derived(game instanceof DailyGame ? game : null);
  const raced = $derived(game instanceof RacedGame ? game : null);
  const isWon = $derived(game.phase === 'solved');
  const time = $derived(clock(game.seconds));
  const { mistakes, hints, score, level } = $derived(game.view);

  const achieved = $derived.by(() => {
    if (daily) {
      const month = monthOf(daily.day);
      return daily.isLate
        ? dailyText.towardsMedal(month, dailyRecord.solvedIn(month))
        : text.streak(daily.streak);
    }
    if (raced) {
      const compare = raced.isWinner ? challengeText.won : challengeText.beaten;
      return compare(raced.margin, raced.rival.name);
    }
    return game.isRecord || game.best === null
      ? text.recordIn(level)
      : text.bestIn(level, game.best);
  });
</script>

{#snippet picture()}
  {#if isWon}<FreeRope />{:else}<LevelKnot {level} alone />{/if}
{/snippet}

<Frame {picture} grounded={isWon}>
  {#if isWon}
    <Finish
      title={raced?.isWinner ? text.victory : text.won}
      {time}
      detail="{text.points(score.total)}. {text.summary(mistakes, hints)}"
      {achieved}
    />
  {:else}
    <Title title={text.lost} detail={text.outOfMistakes(mistakes, time)} />
  {/if}

  {#snippet actions()}
    {#if raced}
      {@render onward?.()}
    {:else if !isWon}
      <Pill main whole={!daily} onclick={onretry}>{text.retry}</Pill>
      {#if !daily}<Pill onclick={onagain}>{text.playAnother}</Pill>{/if}
    {:else if daily}
      {#if daily.isLate}
        <Pill main whole onclick={() => router.go({ screen: 'calendar' })}>
          {dailyText.calendar}
        </Pill>
      {:else}
        <ShareResult game={daily} />
        <Pill onclick={() => router.go({ screen: 'calendar' })}>{dailyText.calendar}</Pill>
      {/if}
    {:else}
      <Pill main whole onclick={onagain}>{text.playAnother}</Pill>
    {/if}
    <Pill onclick={onreview}>{text.review}</Pill>
    {#if isWon && !daily && !raced}
      <Pill disabled={opening.isBusy} title={challengeText.challengeTip} onclick={onchallenge}>
        <span aria-live="polite">
          {opening.hasFailed ? challengeText.notCreated : challengeText.challenge}
        </span>
      </Pill>
    {/if}
  {/snippet}
</Frame>
