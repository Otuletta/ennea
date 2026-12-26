<script lang="ts">
  import SharePill from '../../components/SharePill.svelte';
  import type { DailyGame } from '../../daily/daily-game.svelte';
  import { addressOf } from '../../navigation/router.svelte';
  import { dailyResult, text } from '../../text';

  let { game }: { game: DailyGame } = $props();

  const result = () => `${dailyResult(game)}\n${addressOf({ screen: 'daily' })}`;
</script>

<SharePill
  shareLabel={text.shareResult}
  copyLabel={text.copyResult}
  shared={() => ({ text: result() })}
  copied={result}
/>
