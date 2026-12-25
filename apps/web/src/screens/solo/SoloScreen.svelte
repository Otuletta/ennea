<script lang="ts">
  import Actions from '../../components/Actions.svelte';
  import Board from '../../components/Board.svelte';
  import Dock from '../../components/Dock.svelte';
  import Pill from '../../components/Pill.svelte';
  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { dissolve, land } from '../../components/transitions';
  import { DailyGame } from '../../daily/daily-game.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { runKey } from '../../play/keyboard';
  import { Replay } from '../../replay/replay.svelte';
  import { soloCommand } from '../../solo/keyboard';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { text } from '../../text/es';
  import { transition } from '../../theme/transition';
  import HintPills from './HintPills.svelte';
  import PauseVeil from './PauseVeil.svelte';
  import ShareResult from './ShareResult.svelte';
  import SoloNotice from './SoloNotice.svelte';
  import SoloPanel from './SoloPanel.svelte';
  import SoloReview from './SoloReview.svelte';
  import SoloTools from './SoloTools.svelte';

  const ROOM = { play: 212, ending: 250, hint: 300 };

  let { game }: { game: SoloGame } = $props();

  let replay = $state.raw<Replay | null>(null);

  const isPaused = $derived(game.phase === 'hidden');
  const daily = $derived(game instanceof DailyGame ? game : null);
  const isWon = $derived(game.phase === 'solved');
  const moment = $derived(game.isOver ? 'ending' : game.hint ? 'hint' : 'play');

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
    const track = { id: 0, name: '', tint: 'var(--mine)', solves: progress, stalls };
    transition('screen', () => (replay = new Replay(game.board, [track])));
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
  <SoloReview
    level={game.view.level}
    {replay}
    onclose={closeReview}
    onagain={daily ? undefined : playAnother}
  />
{:else}
  <Scene under={ROOM[moment]}>
    {#snippet panel()}<SoloPanel {game} />{/snippet}

    {#snippet slab()}
      <Board play={game}>
        {#snippet layer()}<Sparks sparks={game.sparks} />{/snippet}
        {#snippet veil()}<PauseVeil onresume={() => game.togglePause()} />{/snippet}
      </Board>
    {/snippet}

    {#snippet deck()}
      {#if game.isOver}
        <Actions delay={isWon ? 900 : 400}>
          {#if isWon}
            <Pill large onclick={openReview}>{text.review}</Pill>
          {:else}
            <Pill large main onclick={() => game.retry()}>{text.retry}</Pill>
          {/if}
          {#if !daily}
            <Pill large main={isWon} onclick={() => game.start(game.view.level)}>
              {text.playAnother}
            </Pill>
          {:else if isWon}
            <ShareResult game={daily} />
          {/if}
        </Actions>
      {:else if !layout.isPhone}
        <div in:land out:dissolve><Dock play={game} /></div>
      {:else if game.hint}
        <Actions><HintPills {game} hint={game.hint} large /></Actions>
      {:else}
        <PlayKeypad play={game} />
      {/if}
    {/snippet}

    {#snippet side()}
      {#if layout.isPhone && moment !== 'play'}
        <div role="status"><SoloNotice {game} /></div>
      {:else}
        <SoloTools {game} />
      {/if}
    {/snippet}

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
