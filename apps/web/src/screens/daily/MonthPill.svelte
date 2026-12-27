<script lang="ts">
  import Pill from '../../components/Pill.svelte';
  import { monthOf } from '../../daily/calendar';
  import { router } from '../../navigation/router.svelte';
  import { dailyText } from '../../text';

  let { day }: { day: number } = $props();
</script>

<Pill icon="calendar" title={dailyText.calendar} onclick={() => router.go({ screen: 'calendar' })}>
  {dailyText.month(monthOf(day))}
</Pill>
