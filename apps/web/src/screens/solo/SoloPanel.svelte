<script lang="ts">
  import Message from '../../components/Message.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import { rise } from '../../components/transitions';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { clock, text } from '../../text/es';
  import { explain } from '../../text/lessons';
  import LevelMenu from './LevelMenu.svelte';

  let { game }: { game: SoloGame } = $props();

  const advice = $derived(game.hint ? explain(game.hint) : null);
</script>

<Panel hero={clock(game.seconds)} heroRole="timer">
  {#snippet label()}<LevelMenu {game} />{/snippet}

  {#if advice}
    <Message title={advice.title} body={advice.body}>
      <Pill main onclick={() => game.followHint()}>{advice.action}</Pill>
      <Pill onclick={() => game.dismissHint()}>{text.close}</Pill>
    </Message>
  {:else if game.phase === 'solved'}
    <Message
      title={text.won}
      body={text.summary(game.view.mistakes, game.view.hints)}
      delay={700}
    />
  {:else if game.phase === 'over'}
    <Message title={text.lost} body={text.outOfMistakes(game.view.mistakes)} delay={300} />
  {:else}
    <div>{text.remaining(game.remaining)}</div>
    {#if game.view.mistakes > 0}
      <div class="mistakes" in:rise>
        {text.mistakes(game.view.mistakes, game.view.rules.mistakeLimit)}
      </div>
    {/if}
  {/if}
</Panel>

<style>
  .mistakes {
    color: var(--wrong);
  }
</style>
