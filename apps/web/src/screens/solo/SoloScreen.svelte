<script lang="ts">
  import Board from '../../components/Board.svelte';
  import Dock from '../../components/Dock.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { dissolve, land } from '../../components/transitions';
  import { router } from '../../navigation/router.svelte';
  import { runKey } from '../../play/keyboard';
  import { Replay } from '../../replay/replay.svelte';
  import { currentGame } from '../../solo/current-game.svelte';
  import { soloCommand } from '../../solo/keyboard';
  import { text } from '../../text/es';
  import { transition } from '../../theme/transition';
  import PauseVeil from './PauseVeil.svelte';
  import SoloPanel from './SoloPanel.svelte';
  import SoloReview from './SoloReview.svelte';
  import SoloTools from './SoloTools.svelte';

  const game = currentGame();

  let replay = $state.raw<Replay | null>(null);

  const isPaused = $derived(game.phase === 'hidden');
  const isWon = $derived(game.phase === 'solved');

  $effect(() => {
    if (game.phase !== 'playing') return;
    const timer = setInterval(() => game.tick(), 250);
    return () => clearInterval(timer);
  });

  $effect(() => () => game.pause());

  function pauseWhenHidden() {
    if (document.hidden) game.pause();
  }

  function openReview() {
    const { progress, stalls } = game.review();
    const track = { id: 0, name: '', tint: 'var(--ink)', solves: progress, stalls };
    transition('screen', () => (replay = new Replay(game.board, [track], false)));
  }

  function closeReview() {
    replay?.stop();
    transition('screen', () => (replay = null));
  }

  function playAnother() {
    replay?.stop();
    transition('screen', () => {
      replay = null;
      game.start(game.view.level);
    });
  }
</script>

<svelte:window onkeydown={(event) => !replay && runKey(event, soloCommand(event, game))} />
<svelte:document onvisibilitychange={pauseWhenHidden} />

{#if replay}
  <SoloReview level={game.view.level} {replay} onclose={closeReview} onagain={playAnother} />
{:else}
  <Scene>
    {#snippet panel()}<SoloPanel {game} />{/snippet}

    {#snippet slab()}
      <Board play={game}>
        {#snippet veil()}<PauseVeil onresume={() => game.togglePause()} />{/snippet}
      </Board>
    {/snippet}

    {#snippet deck()}
      {#if game.isOver}
        <div class="finish" in:land={{ delay: isWon ? 900 : 400 }} out:dissolve>
          {#if isWon}
            <Pill large onclick={openReview}>{text.review}</Pill>
          {:else}
            <Pill large main onclick={() => game.retry()}>{text.retry}</Pill>
          {/if}
          <Pill large main={isWon} onclick={() => game.start(game.view.level)}>
            {text.playAnother}
          </Pill>
        </div>
      {:else}
        <div in:land out:dissolve><Dock play={game} /></div>
      {/if}
    {/snippet}

    {#snippet side()}<SoloTools {game} />{/snippet}

    {#snippet corner()}
      <RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
      {#if !game.isOver}
        <RoundButton
          icon={isPaused ? 'play' : 'pause'}
          label={isPaused ? text.resume : text.pause}
          onclick={() => game.togglePause()}
        />
      {/if}
      <ThemeButton />
    {/snippet}
  </Scene>
{/if}

<style>
  .finish {
    display: flex;
    gap: calc(12 * var(--u));
  }
</style>
