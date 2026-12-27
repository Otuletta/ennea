<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import { dateOf, monthOf } from '../../daily/calendar';
  import { currentDay } from '../../daily/current-day';
  import { levelOn } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { dailyText, text } from '../../text';
  import DayStage from './DayStage.svelte';
  import MonthPill from './MonthPill.svelte';

  let { onplay }: { onplay: () => void } = $props();

  const day = $derived(currentDay());
  const streak = $derived(dailyRecord.streakOn(day));
  const savedOn = $derived(
    [...streak.forgiven].find((date) => monthOf(date) === monthOf(day)) ?? null,
  );
</script>

{#snippet run()}
  <div class="lead run">
    <strong><Icon name="streak" size={46} />{dailyText.streakTitle(streak.length)}</strong>
    <p>{dailyText.joker(savedOn)}</p>
  </div>
{/snippet}

<Page
  kicker={dailyText.ofTheDay}
  title={dailyText.weekday(day)}
  detail={dailyText.levelOf(day, levelOn(day))}
>
  <DayStage value={dateOf(day).getUTCDate()} {day} />
  {#if layout.isStacked}{@render run()}{/if}

  {#snippet actions()}
    {#if !layout.isStacked}{@render run()}{/if}
    <MonthPill {day} />
    <Pill main icon="playing" onclick={onplay}>{text.play}</Pill>
  {/snippet}
</Page>

<style>
  strong {
    display: flex;
    gap: calc(12 * var(--u));
    align-items: center;
    font-size: calc(36 * var(--u));
    font-weight: 450;
    line-height: 1.25;
    letter-spacing: -0.02em;
  }

  strong > :global(svg) {
    width: calc(46 * var(--u));
    height: calc(46 * var(--u));
    margin-left: calc(-8 * var(--u));
    color: var(--streak);
  }

  p {
    max-width: calc(340 * var(--u));
    margin: calc(12 * var(--u)) 0 0;
    color: var(--soft);
    font-size: max(15px, calc(21 * var(--u)));
    line-height: 1.4;
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    strong {
      gap: calc(8 * var(--u));
      font-size: max(16px, calc(21 * var(--u)));
    }

    strong > :global(svg) {
      width: calc(28 * var(--u));
      height: calc(28 * var(--u));
      margin-left: calc(-4 * var(--u));
    }

    p {
      max-width: none;
      margin-top: calc(4 * var(--u));
      font-size: max(14px, calc(16 * var(--u)));
      line-height: 1.35;
    }
  }

  :global([data-layout~='turned']) .run {
    max-width: calc(330 * var(--u));

    & p {
      margin: 0;
      font-size: max(12.5px, calc(13.5 * var(--u)));
      line-height: 1.25;
    }

    & strong {
      font-size: max(14px, calc(17 * var(--u)));
    }
  }
</style>
