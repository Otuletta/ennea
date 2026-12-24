<script lang="ts">
  import type { Game } from '../game/game.svelte';
  import { text } from '../text/es';
  import Icon from './Icon.svelte';
  import { dissolve, land } from './transitions';

  let { game }: { game: Game } = $props();
</script>

<button class="veil" onclick={() => game.togglePause()}>
  <span class="play" in:land={{ delay: 120 }} out:dissolve><Icon name="play" size={40} /></span>
  <span class="label" in:land={{ delay: 180 }} out:dissolve>{text.resume}</span>
</button>

<style>
  .veil {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(18 * var(--u));
    width: 100%;
  }

  .veil:focus-visible {
    outline-offset: calc(-12 * var(--u));
    border-radius: calc(40 * var(--u));
  }

  .play {
    display: grid;
    place-items: center;
    width: calc(104 * var(--u));
    height: calc(104 * var(--u));
    border-radius: 50%;
    background: var(--lens);
    color: var(--lens-ink);
    transition: transform 0.3s var(--bounce);
  }

  .veil:hover .play {
    transform: scale(1.06);
  }

  .label {
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 500;
  }
</style>
