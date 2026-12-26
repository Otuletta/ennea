<script lang="ts">
  import { RacedGame } from '../../challenge/raced-game.svelte';
  import Panel from '../../components/Panel.svelte';
  import ScoreLine from '../../components/ScoreLine.svelte';
  import { rise } from '../../components/transitions';
  import Icon from '../../components/Icon.svelte';
  import { DailyGame } from '../../daily/daily-game.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { challengeText } from '../../text/challenge';
  import { dailyText } from '../../text/daily';
  import { clock, text } from '../../text/es';
  import HintPills from './HintPills.svelte';
  import LevelMenu from './LevelMenu.svelte';
  import SoloNotice from './SoloNotice.svelte';

  let { game }: { game: SoloGame } = $props();

  const hint = $derived(game.hint);
  const isTold = $derived(!layout.isPhone && (hint !== null || game.isOver));
  const raced = $derived(game instanceof RacedGame ? game : null);
  const isScored = $derived(hint === null || layout.isUpright);
  const isCounting = $derived(
    !isTold && game.phase !== 'solved' && !(layout.isTurned && hint !== null),
  );
</script>

{#snippet points()}
  {#if isScored}
    {#key game.round}<ScoreLine
        score={game.view.score}
        counting={!game.isOver}
        isRecord={game.isRecord}
      />{/key}
  {/if}
{/snippet}

<Panel hero={clock(game.seconds)} heroRole="timer">
  {#snippet label()}
    {#if game instanceof DailyGame}
      <h1>
        <button title={dailyText.calendar} onclick={() => router.go({ screen: 'calendar' })}>
          <span>
            {game.isLate
              ? dailyText.level(game.day, game.view.level)
              : text.dailyLevel(game.view.level)}
          </span>
          <Icon name="calendar" size={22} />
        </button>
      </h1>
    {:else if raced}
      <h1>{challengeText.against(raced.rival.name)}</h1>
    {:else}
      <LevelMenu {game} />
    {/if}
  {/snippet}

  {#if !layout.isPhone}{@render points()}{/if}
  {#if isTold}
    <SoloNotice {game}>
      {#if hint}<HintPills {game} {hint} />{/if}
    </SoloNotice>
  {/if}

  {#snippet beside()}
    {#if layout.isPhone}{@render points()}{/if}
    {#if isCounting}
      <div class="counts">
        <div>{layout.isUpright ? text.left(game.remaining) : text.remaining(game.remaining)}</div>
        {#if game.view.mistakes > 0}
          <div class="mistakes" in:rise>
            {text.mistakes(game.view.mistakes, game.view.rules.mistakeLimit)}
          </div>
        {/if}
      </div>
    {/if}
  {/snippet}
</Panel>

<style>
  h1 {
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font: inherit;
  }

  button {
    display: flex;
    align-items: center;
    gap: 0.4em;
    max-width: 100%;
    transition: color 0.2s ease;
  }

  button:hover {
    color: var(--ink);
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :global([data-layout~='phone']) button {
    min-height: var(--bar);
  }

  .mistakes {
    color: var(--wrong);
  }

  .counts {
    display: contents;
  }

  :global([data-layout~='upright']) .counts {
    display: flex;
    justify-content: flex-end;
    gap: calc(12 * var(--u));
    white-space: nowrap;
  }
</style>
