<script lang="ts">
  import type { Game } from '../game/game.svelte';
  import { clock, explain, text } from '../text/es';
  import LevelMenu from './LevelMenu.svelte';
  import { rise } from './transitions';

  let { game }: { game: Game } = $props();

  const time = $derived(clock(game.seconds));
  const advice = $derived(game.hint ? explain(game.hint) : null);
</script>

<header>
  <div class="heading">
    <LevelMenu {game} />
    <div class={['time', { long: time.length > 5 }]} role="timer" aria-label={time}>
      {#each time as glyph, index (time.length - index)}
        <span class={{ colon: glyph === ':' }} aria-hidden="true">{glyph}</span>
      {/each}
    </div>
  </div>

  <div class="status" aria-live="polite">
    {#if advice}
      <div in:rise>
        <h2>{advice.title}</h2>
        <p class="lesson">{advice.body}</p>
        <div class="actions">
          <button class="main" onclick={() => game.followHint()}>{advice.action}</button>
          <button onclick={() => game.dismissHint()}>{text.close}</button>
        </div>
      </div>
    {:else if game.view.status === 'won'}
      <div in:rise={{ delay: 700 }}>
        <h2>{text.won}</h2>
        <p>{text.summary(game.view.mistakes, game.view.hints)}</p>
      </div>
    {:else if game.view.status === 'lost'}
      <div in:rise={{ delay: 300 }}>
        <h2>{text.lost}</h2>
        <p>{text.outOfMistakes(game.view.mistakes)}</p>
      </div>
    {:else}
      <div>
        <p>{text.remaining(game.remaining)}</p>
        {#if game.view.mistakes > 0}
          <p class="mistakes" in:rise>
            {text.mistakes(game.view.mistakes, game.view.rules.mistakeLimit)}
          </p>
        {/if}
      </div>
    {/if}
  </div>
</header>

<style>
  header {
    position: relative;
    max-width: calc(284 * var(--u));
    margin-top: calc(-40 * var(--u));
  }

  .time {
    display: flex;
    margin-left: -0.05em;
    font-size: calc(104 * var(--u));
    font-weight: 200;
    line-height: 1;
  }

  .time span {
    width: 0.58em;
    text-align: center;
  }

  .time .colon {
    width: 0.24em;
  }

  .long {
    font-size: calc(76 * var(--u));
  }

  .status {
    position: absolute;
    top: 100%;
    left: 0;
    width: 100%;
    margin-top: calc(18 * var(--u));
    font-size: max(14px, calc(19 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
  }

  h2 {
    margin: 0 0 calc(8 * var(--u));
    font-size: max(18px, calc(28 * var(--u)));
    font-weight: 500;
    line-height: 1.15;
    letter-spacing: -0.01em;
    color: var(--ink);
  }

  p {
    margin: 0;
    text-wrap: pretty;
  }

  .mistakes {
    color: var(--wrong);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: calc(10 * var(--u));
    margin-top: calc(20 * var(--u));
  }

  .actions button {
    height: max(40px, calc(48 * var(--u)));
    padding: 0 calc(22 * var(--u));
    border-radius: calc(26 * var(--u));
    background: var(--chip);
    color: var(--ink);
    font-weight: 550;
    transition: transform 0.25s var(--bounce);
  }

  .actions button:active {
    transform: scale(0.96);
  }

  .actions .main {
    background: var(--lens);
    color: var(--lens-ink);
  }

  @media (max-aspect-ratio: 11/10) {
    header {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: end;
      column-gap: calc(40 * var(--u));
      width: calc(684 * var(--u));
      min-height: calc(270 * var(--u));
      padding-top: calc(60 * var(--u));
      max-width: none;
      margin: 0;
    }

    .status {
      position: static;
      padding-bottom: calc(14 * var(--u));
    }
  }
</style>
