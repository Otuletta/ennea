<script lang="ts">
  import type { Race } from '@sudoku/model';

  import type { Challenge } from '../../challenge/challenge.svelte';
  import SharePill from '../../components/SharePill.svelte';
  import { addressOf } from '../../navigation/router.svelte';
  import { challengeText, text } from '../../text';

  let { challenge, race }: { challenge: Challenge; race: Race } = $props();

  const url = $derived(addressOf({ screen: 'challenge', code: challenge.code }));
</script>

<SharePill
  shareLabel={challengeText.shareIt}
  copyLabel={text.copyLink}
  shared={() => ({ text: challengeText.share(race.puzzle.level, race.elapsed), url })}
  copied={() => url}
/>
