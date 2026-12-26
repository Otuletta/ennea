<script lang="ts">
  import type { Snippet } from 'svelte';

  import { RacedGame } from '../../challenge/raced-game.svelte';
  import Message from '../../components/Message.svelte';
  import { monthOf } from '../../daily/calendar';
  import { DailyGame } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { challengeText } from '../../text/challenge';
  import { dailyText } from '../../text/daily';
  import { text } from '../../text/es';
  import { explain } from '../../text/lessons';

  let { game, children }: { game: SoloGame; children?: Snippet } = $props();

  const wonWith = $derived(text.summary(game.view.mistakes, game.view.hints));
  const title = $derived(game instanceof RacedGame && game.isWinner ? text.victory : text.won);
  const achieved = $derived.by(() => {
    if (game instanceof DailyGame) {
      const month = monthOf(game.day);
      return game.isLate
        ? dailyText.towardsMedal(month, dailyRecord.solvedIn(month))
        : text.streak(game.streak);
    }
    if (game instanceof RacedGame) {
      const compare = game.isWinner ? challengeText.won : challengeText.beaten;
      return compare(game.margin, game.rival.name);
    }
    return text.earned(game.view.score, game.isRecord ? null : game.best);
  });
  const advice = $derived(game.hint ? explain(game.hint) : null);
</script>

{#if advice}
  <Message title={advice.title} body={advice.body} {children} />
{:else if game.phase === 'solved'}
  <Message {title} body="{wonWith} {achieved}" delay={700} large />
{:else if game.phase === 'over'}
  <Message title={text.lost} body={text.outOfMistakes(game.view.mistakes)} delay={300} large />
{/if}
