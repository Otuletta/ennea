<script lang="ts">
  import Frame from '../../components/Frame.svelte';
  import Pill from '../../components/Pill.svelte';
  import Title from '../../components/Title.svelte';
  import { monthOf, today } from '../../daily/calendar';
  import { levelOn } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import { router } from '../../navigation/router.svelte';
  import { LEVELS, dailyText, text } from '../../text';
  import WeekRope from './WeekRope.svelte';

  let { onplay }: { onplay: () => void } = $props();

  const day = today();
  const level = levelOn(day);

  const streak = $derived(dailyRecord.streakOn(day));
</script>

<Frame>
  {#snippet picture()}<WeekRope {day} forgiven={streak.forgiven} />{/snippet}

  <Title
    title={dailyText.dayName(day)}
    detail="{LEVELS[level]}. {dailyText.streak(streak.length)}"
  />

  {#snippet actions()}
    <Pill main onclick={onplay}>{text.play}</Pill>
    <Pill title={dailyText.calendar} onclick={() => router.go({ screen: 'calendar' })}>
      {dailyText.month(monthOf(day))}
    </Pill>
  {/snippet}
</Frame>
