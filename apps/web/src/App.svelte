<script lang="ts">
  import Board from './components/Board.svelte';
  import Corner from './components/Corner.svelte';
  import Dock from './components/Dock.svelte';
  import Finish from './components/Finish.svelte';
  import Panel from './components/Panel.svelte';
  import Tools from './components/Tools.svelte';
  import { Game } from './game/game.svelte';
  import { handleKey } from './game/keyboard';

  const game = new Game();

  $effect(() => {
    if (game.view.status !== 'playing') return;
    const timer = setInterval(() => game.tick(), 250);
    return () => clearInterval(timer);
  });

  function pauseWhenHidden() {
    if (document.hidden) game.pause();
  }
</script>

<svelte:window onkeydown={(event) => handleKey(event, game)} />
<svelte:document onvisibilitychange={pauseWhenHidden} />

<main>
  <Panel {game} />
  <div class="stage">
    <Board {game} />
    <div class="deck">
      {#if game.isOver}
        <Finish {game} />
      {:else}
        <Dock {game} />
      {/if}
    </div>
  </div>
  <Tools {game} />
  <Corner {game} />
</main>

<style>
  main {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    height: 100dvh;
    padding: 0 calc(64 * var(--u));
  }

  .stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(30 * var(--u));
  }

  .deck {
    position: relative;
    display: grid;
    place-items: center;
    height: calc(78 * var(--u));
  }

  .deck > :global(*) {
    grid-area: 1 / 1;
  }

  @media (max-aspect-ratio: 11/10) {
    main {
      grid-template-columns: auto;
      align-content: center;
      justify-content: center;
      gap: calc(34 * var(--u));
      padding: 0;
    }
  }
</style>
