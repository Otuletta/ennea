<script lang="ts">
  import type { Game } from '../game/game.svelte';
  import { text } from '../text/es';
  import { theme } from '../theme/theme.svelte';
  import Icon from './Icon.svelte';

  let { game }: { game: Game } = $props();

  const paused = $derived(game.view.status === 'paused');
  const themeLabel = $derived(theme.current === 'dark' ? text.lightMode : text.darkMode);
</script>

<div class="corner" role="group" aria-label={text.options}>
  {#if !game.isOver}
    <button
      aria-label={paused ? text.resume : text.pause}
      title={paused ? text.resume : text.pause}
      onclick={() => game.togglePause()}
    >
      <Icon name={paused ? 'play' : 'pause'} size={22} />
    </button>
  {/if}
  <button
    aria-label={themeLabel}
    title={themeLabel}
    onclick={(event) => theme.toggle(event.currentTarget.getBoundingClientRect())}
  >
    <Icon name="theme" size={22} />
  </button>
</div>

<style>
  .corner {
    position: absolute;
    top: calc(40 * var(--u));
    right: calc(64 * var(--u));
    display: flex;
    gap: calc(8 * var(--u));
  }

  button {
    display: grid;
    place-items: center;
    width: max(40px, calc(54 * var(--u)));
    height: max(40px, calc(54 * var(--u)));
    border-radius: 50%;
    color: var(--soft);
    transition:
      background 0.2s ease,
      color 0.2s ease;
  }

  button:hover {
    background: var(--chip);
    color: var(--ink);
  }

  @media (max-aspect-ratio: 11/10) {
    .corner {
      top: calc(24 * var(--u));
      right: calc(28 * var(--u));
    }
  }
</style>
