<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import { rise } from '../../components/transitions';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { LEVELS, clock, text } from '../../text';

  interface Props {
    game: SoloGame;
    onresume: () => void;
    ondiscard: () => void;
  }

  let { game, onresume, ondiscard }: Props = $props();

  let isAsking = $state(false);

  const focus = (row: HTMLElement) => row.querySelector('button')?.focus();

  function giveUp(event: KeyboardEvent) {
    if (event.key === 'Escape') isAsking = false;
  }
</script>

<svelte:window onkeydown={giveUp} />

{#if isAsking}
  <div class="resume" role="alertdialog" aria-label={text.askDiscard} in:rise {@attach focus}>
    <span>{text.askDiscard}</span>
    <Pill onclick={() => (isAsking = false)}>{text.no}</Pill>
    <Pill main onclick={ondiscard}>{text.discard}</Pill>
  </div>
{:else}
  <div class="resume">
    <Pill
      main
      aria-label="{text.continueGame}, {LEVELS[game.view.level]}, {clock(game.seconds)}"
      onclick={onresume}
    >
      <Icon name="play" size={26} />
      {text.resume}
      <small>{LEVELS[game.view.level]}, {clock(game.seconds)}</small>
    </Pill>
    <RoundButton icon="close" label={text.discardGame} filled onclick={() => (isAsking = true)} />
  </div>
{/if}

<style>
  .resume {
    display: flex;
    flex: 1 0 100%;
    align-items: center;
    gap: calc(12 * var(--u));
  }

  .resume > :global(.main) {
    min-width: calc(372 * var(--u));
  }

  [role='alertdialog'] > :global(button) {
    min-width: 0;
    padding: 0 calc(30 * var(--u));
  }

  span {
    margin-right: calc(12 * var(--u));
    font-size: max(15px, calc(25 * var(--u)));
    line-height: 1.2;
  }

  small {
    font-size: 0.82em;
    font-variant-numeric: tabular-nums;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .resume {
      gap: calc(10 * var(--u));
    }

    .resume > :global(.main) {
      flex: 1;
      min-width: 0;
    }

    [role='alertdialog'] > :global(button) {
      flex: none;
      padding: 0 calc(22 * var(--u));
    }

    span {
      flex: 1;
      margin: 0;
      font-size: max(15px, calc(19 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .resume {
      gap: calc(8 * var(--u));
    }

    .resume > :global(.main) {
      min-width: 0;
    }

    span {
      font-size: max(14px, calc(18 * var(--u)));
    }
  }
</style>
