<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { dissolve, rise } from '../../components/transitions';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { LEVELS, clock, text } from '../../text/es';

  interface Props {
    game: SoloGame;
    onresume: () => void;
    ondiscard: () => void;
  }

  let { game, onresume, ondiscard }: Props = $props();

  let isAsking = $state(false);
  let wasAsked = $state(false);

  function ask() {
    isAsking = true;
    wasAsked = true;
  }

  function giveUp(event: KeyboardEvent) {
    if (event.key === 'Escape') isAsking = false;
  }

  const focus = (button: HTMLElement) => button.focus();
</script>

<svelte:window onkeydown={giveUp} />

<div class={['resume', { asking: isAsking }]} in:rise|global={{ delay: 260 }} out:dissolve>
  {#if isAsking}
    <div class="face" role="alertdialog" aria-label={text.askDiscard} in:rise={{ duration: 280 }}>
      <span>{text.askDiscard}</span>
      <button class="answer" onclick={() => (isAsking = false)} {@attach focus}>
        {text.no}
      </button>
      <button class="answer sure" onclick={ondiscard}>{text.discard}</button>
    </div>
  {:else}
    <div class="face" in:rise={{ duration: wasAsked ? 280 : 0 }}>
      <button class="play" onclick={onresume}>
        <i><Icon name="play" size={18} /></i>
        <span>{text.continueGame}</span>
        <small>{LEVELS[game.view.level]}, {clock(game.seconds)}</small>
      </button>
      <button
        class="discard"
        aria-label={text.discardGame}
        title={text.discardGame}
        onclick={ask}
        {@attach wasAsked && focus}
      >
        <Icon name="close" size={22} />
      </button>
    </div>
  {/if}
</div>

<style>
  .resume {
    height: max(44px, calc(56 * var(--u)));
    border-radius: calc(40 * var(--u));
    background: var(--glass);
    backdrop-filter: blur(26px) saturate(1.3);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair);
    font-size: max(14px, calc(20 * var(--u)));
    font-weight: 550;
    white-space: nowrap;
  }

  .face,
  .play {
    display: flex;
    align-items: center;
    height: 100%;
  }

  .play {
    gap: calc(12 * var(--u));
    padding: 0 calc(12 * var(--u)) 0 calc(9 * var(--u));
    border-radius: inherit;
  }

  i {
    display: grid;
    place-items: center;
    width: max(28px, calc(38 * var(--u)));
    height: max(28px, calc(38 * var(--u)));
    border-radius: 50%;
    background: var(--mark-accent);
    color: var(--lens-ink);
    transition: transform 0.35s var(--bounce);
  }

  i :global(path) {
    fill: currentColor;
  }

  small {
    font-size: inherit;
    font-weight: 450;
    color: var(--soft);
  }

  .discard {
    display: grid;
    place-items: center;
    width: max(44px, calc(56 * var(--u)));
    height: 100%;
    border-radius: 50%;
    color: var(--soft);
    transition: color 0.2s ease;
  }

  .asking .face {
    gap: calc(8 * var(--u));
    padding: 0 calc(8 * var(--u)) 0 calc(24 * var(--u));
  }

  .asking span {
    margin-right: calc(8 * var(--u));
  }

  .answer {
    height: calc(100% - 12 * var(--u));
    padding: 0 calc(18 * var(--u));
    border-radius: calc(30 * var(--u));
    background: var(--chip);
  }

  .sure {
    background: var(--lens);
    color: var(--lens-ink);
  }

  @media (hover: hover) {
    .play:hover i {
      transform: scale(1.1);
    }

    .discard:hover {
      color: var(--ink);
    }
  }

  :global([data-layout~='upright']) .asking .face {
    padding-left: calc(18 * var(--u));
  }

  :global([data-layout~='upright']) .answer {
    padding: 0 calc(15 * var(--u));
  }
</style>
