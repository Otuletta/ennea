<script lang="ts">
  import type { Snippet } from 'svelte';

  import { RacedGame } from '../../challenge/raced-game.svelte';
  import Facts from '../../components/Facts.svelte';
  import type { Figure } from '../../components/lineup';
  import Nine from '../../components/Nine.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import Tally from '../../components/Tally.svelte';
  import { DailyGame } from '../../daily/daily-game.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { DIGITS } from '../../play/cells';
  import type { Opening } from '../../room/opening.svelte';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { LEVELS, challengeText, clock, dailyText, numeral, text } from '../../text';
  import DailyFigure from '../daily/DailyFigure.svelte';
  import MonthPill from '../daily/MonthPill.svelte';
  import ShareResult from './ShareResult.svelte';

  const FALL = [6, 2, 7, 4, 9, 1, 8, 3, 5];
  const FALLEN = 'color-mix(in srgb, var(--wrong) 50%, var(--navy-0))';
  const TILTS: Record<number, number> = { 1: -5, 3: 6, 5: 7, 8: -6 };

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

  const title = $derived.by(() => {
    if (!isWon) return text.lost;
    return raced?.isWinner ? text.victory : text.won;
  });
  const isRecord = $derived(isWon && !daily && !raced && (game.isRecord || game.best === null));
  const compared = $derived.by(() => {
    if (!isWon || daily) return '';
    if (raced) {
      const compare = raced.isWinner ? challengeText.won : challengeText.beaten;
      return compare(raced.margin, raced.rival.name);
    }
    return isRecord ? text.recordIn(level) : text.bestIn(level, game.best!);
  });
  const summary = $derived(
    isWon ? text.summary(mistakes, hints) : text.outOfMistakes(mistakes, game.remaining),
  );
  const detail = $derived.by(() => {
    if (!isWon) return summary;
    return isRecord ? undefined : compared;
  });
  const facts = $derived([
    { value: time, name: text.timeColumn },
    {
      value: numeral(score.total),
      name: isRecord ? text.record : text.pointsColumn,
      isRecord,
    },
    { value: String(mistakes), name: text.mistakesStat(mistakes) },
    { value: String(hints), name: text.hintsStat(hints) },
  ]);
  const figures = $derived(DIGITS.map(isWon ? stand : fall));

  function stand(digit: number): Figure {
    return { glyph: String(digit), ink: digit === 5 ? 'sand' : inkOf(digit) };
  }

  function fall(digit: number): Figure {
    const glyph = String(digit);
    if (FALL.indexOf(digit) < mistakes) {
      return { glyph, color: FALLEN, lies: digit === 6 ? -1 : 1 };
    }
    return { glyph, ink: inkOf(digit), tilt: TILTS[digit] };
  }

  function inkOf(digit: number): 'navy' | 'blue' {
    return digit % 2 ? 'navy' : 'blue';
  }
</script>

<Page
  kicker={daily ? dailyText.dayName(daily.day) : LEVELS[level]}
  {title}
  detail={layout.isStacked ? detail : undefined}
>
  {#if daily && isWon}<DailyFigure game={daily} />{:else}<Nine {figures} />{/if}
  {#if layout.isStacked}<Facts {facts} />{/if}

  {#snippet actions()}
    {#if !layout.isStacked}
      <Tally {time}>
        <b>{text.points(score.total)}</b>
        {#if compared}
          <span class={{ record: isRecord || raced?.isWinner }}>{compared}</span>
        {/if}
        <span>{summary}</span>
      </Tally>
    {/if}
    <Pill icon="replay" onclick={onreview}>{text.review}</Pill>
    {#if raced}
      {@render onward?.()}
    {:else if daily}
      <MonthPill day={daily.day} />
      {#if isWon}
        <ShareResult game={daily} />
      {:else}
        <Pill main icon="playing" onclick={onretry}>{text.retry}</Pill>
      {/if}
    {:else if isWon}
      <Pill
        icon="link"
        disabled={opening.isBusy}
        title={challengeText.challengeTip}
        onclick={onchallenge}
      >
        <span aria-live="polite">
          {opening.hasFailed ? challengeText.notCreated : challengeText.challenge}
        </span>
      </Pill>
      <Pill main icon="playing" onclick={onagain}>{text.playAnother}</Pill>
    {:else}
      <Pill icon="plus" onclick={onagain}>{text.playAnother}</Pill>
      <Pill main icon="playing" onclick={onretry}>{text.retry}</Pill>
    {/if}
  {/snippet}
</Page>
