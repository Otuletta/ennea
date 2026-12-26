<script lang="ts">
  import { RacedGame } from '../../challenge/raced-game.svelte';
  import Board from '../../components/Board.svelte';
  import Clock from '../../components/Clock.svelte';
  import EraseKey from '../../components/EraseKey.svelte';
  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import ScoreLine from '../../components/ScoreLine.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import Status from '../../components/Status.svelte';
  import Table from '../../components/Table.svelte';
  import { DailyGame } from '../../daily/daily-game.svelte';
  import { layout } from '../../layout/layout.svelte';
  import Loosening from '../../ropes/Loosening.svelte';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { challengeText, clock, dailyText, text } from '../../text';
  import HintMessage from './HintMessage.svelte';
  import Pacer from './Pacer.svelte';
  import PauseVeil from './PauseVeil.svelte';
  import SoloTools from './SoloTools.svelte';

  let { game }: { game: SoloGame } = $props();

  const isPaused = $derived(game.phase === 'hidden');
  const raced = $derived(game instanceof RacedGame ? game : null);
  const day = $derived(game instanceof DailyGame ? game.day : null);
  const open = $derived(game.board.filter(({ kind }) => kind !== 'given').length);
</script>

{#snippet hint()}
  {#if game.hint}<HintMessage {game} hint={game.hint} />{/if}
{/snippet}

{#snippet rival()}
  {#if raced}<Pacer game={raced} />{/if}
{/snippet}

<Table rail={raced ? rival : undefined} message={game.hint ? hint : undefined}>
  {#snippet corner()}
    {#if !game.isOver}
      <RoundButton
        icon={isPaused ? 'play' : 'pause'}
        label={isPaused ? text.resume : text.pause}
        onclick={() => game.togglePause()}
      />
    {/if}
  {/snippet}

  {#snippet rope()}
    <Loosening
      name="loosening-{game.view.level}"
      loose={1 - game.remaining / open}
      label={text.remaining(game.remaining)}
    />
  {/snippet}

  {#snippet time()}<Clock time={clock(game.seconds)} />{/snippet}

  {#snippet score()}
    {#key game.round}
      <ScoreLine
        score={game.view.score}
        counting={!game.isOver}
        bare={layout.isStacked && raced !== null}
      />
    {/key}
  {/snippet}

  {#snippet status()}
    {#if day !== null}<Status>{dailyText.dayName(day)}</Status>{/if}
    {#if raced && !layout.isStacked}<Status>{challengeText.lead(raced.lead)}</Status>{/if}
    <Status bad={game.view.mistakes > 0}>
      {text.mistakes(game.view.mistakes, game.view.rules.mistakeLimit)}
    </Status>
  {/snippet}

  {#snippet board()}
    <Board play={game}>
      {#snippet layer()}<Sparks sparks={game.sparks} />{/snippet}
      {#snippet veil()}<PauseVeil onresume={() => game.togglePause()} />{/snippet}
    </Board>
  {/snippet}

  {#snippet low()}
    <SoloTools {game} />
    <PlayKeypad play={game}>
      {#snippet last()}{#if layout.isStacked}<EraseKey {game} />{/if}{/snippet}
    </PlayKeypad>
  {/snippet}
</Table>
