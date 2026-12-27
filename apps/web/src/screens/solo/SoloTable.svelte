<script lang="ts">
  import type { Level } from '@sudoku/model';

  import { RacedGame } from '../../challenge/raced-game.svelte';
  import BarButton from '../../components/BarButton.svelte';
  import Board from '../../components/Board.svelte';
  import Clock from '../../components/Clock.svelte';
  import Mistakes from '../../components/Mistakes.svelte';
  import Picker from '../../components/Picker.svelte';
  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import ScoreLine from '../../components/ScoreLine.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import Status from '../../components/Status.svelte';
  import Table from '../../components/Table.svelte';
  import TableTitle from '../../components/TableTitle.svelte';
  import { DailyGame } from '../../daily/daily-game.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { playLevel } from '../../solo/current-game.svelte';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { LEVELS, MODES, challengeText, clock, dailyText, text } from '../../text';
  import { transition } from '../../theme/transition';
  import HintMessage from './HintMessage.svelte';
  import PauseVeil from './PauseVeil.svelte';
  import RacedTools from './RacedTools.svelte';
  import Racers from './Racers.svelte';
  import SoloTools from './SoloTools.svelte';

  let { game }: { game: SoloGame } = $props();

  const levels = $derived(
    (Object.keys(LEVELS) as Level[]).map((id) => ({ id, title: LEVELS[id] })),
  );
  const isPaused = $derived(game.phase === 'hidden');
  const raced = $derived(game instanceof RacedGame ? game : null);
  const day = $derived(game instanceof DailyGame ? game.day : null);
  const { level } = $derived(game.view);

  function change(next: Level) {
    if (next === level) return;
    game.pause();
    transition('screen', () => playLevel(next));
  }
</script>

{#snippet hint()}
  {#if game.hint}<HintMessage {game} hint={game.hint} />{/if}
{/snippet}

{#snippet mistakes()}
  <Mistakes made={game.view.mistakes} limit={game.view.rules.mistakeLimit} />
{/snippet}

{#snippet racers()}
  {#if raced}<Racers game={raced} />{/if}
{/snippet}

<Table rivals={raced ? racers : undefined} message={game.hint ? hint : undefined}>
  {#snippet corner()}
    <BarButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
    {#if day !== null}
      <BarButton
        icon="calendar"
        label={dailyText.calendar}
        onclick={() => router.go({ screen: 'calendar' })}
      />
    {/if}
    {#if !game.isOver}
      <BarButton
        icon={isPaused ? 'play' : 'pause'}
        label={isPaused ? text.resume : text.pause}
        onclick={() => game.togglePause()}
      />
    {/if}
  {/snippet}

  {#snippet title()}
    {#if isPaused}
      <TableTitle title={text.paused} detail={LEVELS[level]} />
    {:else if day !== null}
      <TableTitle title={dailyText.dayName(day)} detail={LEVELS[level]} />
    {:else if raced}
      <TableTitle
        title={MODES.race}
        detail="{LEVELS[level]}, {challengeText.versus(raced.rival.name)}"
      />
    {:else}
      <TableTitle title={LEVELS[level]}>
        <Picker label={text.level} items={levels} value={level} onpick={change} />
      </TableTitle>
    {/if}
  {/snippet}

  {#snippet time()}<Clock time={clock(game.seconds)} />{/snippet}

  {#snippet score()}
    {#if isPaused && layout.isStacked}
      <Status>{LEVELS[level]}</Status>
    {:else}
      {#key game.round}<ScoreLine score={game.view.score} counting={!game.isOver} />{/key}
    {/if}
  {/snippet}

  {#snippet status()}
    {#if raced}
      <div class="race">
        {#if game.view.mistakes > 0}{@render mistakes()}{/if}
        <Status>{challengeText.lead(raced.lead)}</Status>
      </div>
    {:else}
      {@render mistakes()}
    {/if}
  {/snippet}

  {#snippet board()}
    <Board play={game}>
      {#snippet layer()}<Sparks sparks={game.sparks} />{/snippet}
      {#snippet veil()}<PauseVeil onresume={() => game.togglePause()} />{/snippet}
    </Board>
  {/snippet}

  {#snippet keys()}<PlayKeypad play={game} sleeps />{/snippet}
  {#snippet tools()}
    {#if raced}<RacedTools game={raced} />{:else}<SoloTools {game} />{/if}
  {/snippet}
</Table>

<style>
  .race {
    display: flex;
    flex-direction: column-reverse;
    gap: calc(6 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .race {
    flex-direction: row;
    gap: calc(12 * var(--u));
    align-items: center;
  }
</style>
