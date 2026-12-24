<script lang="ts">
  import type { Game } from '../game/game.svelte';
  import { text } from '../text/es';
  import { dissolve, land } from './transitions';

  let { game }: { game: Game } = $props();

  const won = $derived(game.view.status === 'won');
</script>

<div class="finish" in:land={{ delay: won ? 900 : 400 }} out:dissolve>
  {#if !won}
    <button class="main" onclick={() => game.retry()}>{text.retry}</button>
  {/if}
  <button class={{ main: won }} onclick={() => game.start(game.view.level)}>
    {text.playAnother}
  </button>
</div>

<style>
  .finish {
    display: flex;
    gap: calc(12 * var(--u));
  }

  button {
    height: calc(70 * var(--u));
    min-height: 44px;
    padding: 0 calc(38 * var(--u));
    border-radius: calc(40 * var(--u));
    background: var(--chip);
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 550;
    transition: transform 0.28s var(--bounce);
  }

  button:hover {
    transform: scale(1.04);
  }

  button:active {
    transform: scale(0.97);
  }

  .main {
    background: var(--lens);
    color: var(--lens-ink);
  }
</style>
