<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { land } from '../../components/transitions';
  import { text } from '../../text';

  interface Props {
    label: string;
    time?: string;
    streak: number;
    isDone: boolean;
    onplay: () => void;
    onrenew?: () => void;
  }

  let { label, time, streak, isDone, onplay, onrenew }: Props = $props();

  let isAsking = $state(false);

  $effect(() => {
    if (label) isAsking = false;
  });

  function giveUp(event: KeyboardEvent) {
    if (event.key === 'Escape') isAsking = false;
  }
</script>

<svelte:window onkeydown={giveUp} />

<div class={['go', { asking: isAsking }]}>
  {#if onrenew}
    <button
      class="new"
      aria-label={isAsking ? text.close : text.newGame}
      data-tip={isAsking ? undefined : text.newGame}
      in:land
      onclick={() => (isAsking = !isAsking)}
    >
      <Icon name="plus" size={25} />
    </button>
  {/if}
  {#if isAsking}
    <button class="play renew" onclick={onrenew} in:land>{text.renew}</button>
  {:else}
    <button class="play" aria-label={label} onclick={onplay}>
      <Icon name="playing" size={70} />
      {#if time}<span>{time}</span>{/if}
      {#if isDone || streak > 1}
        <span class="streak">
          <Icon name={streak > 1 ? 'streak' : 'check'} size={24} />
          {#if streak > 1}{streak}{/if}
        </span>
      {/if}
    </button>
  {/if}
</div>

<style>
  .go {
    display: flex;
    align-items: center;
    gap: calc(14 * var(--u));
  }

  button {
    border-radius: 999px;
    transition:
      background 0.2s ease,
      scale 0.25s var(--glide);
  }

  button:active {
    scale: 0.97;
  }

  .new {
    display: grid;
    flex: none;
    place-items: center;
    width: max(48px, calc(60 * var(--u)));
    height: max(48px, calc(60 * var(--u)));
    background: var(--chip);
  }

  .play {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: calc(148 * var(--u));
    height: calc(148 * var(--u));
    background: var(--fill);
    color: var(--on);
    font-size: max(14px, calc(18 * var(--u)));
    font-weight: 550;
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
  }

  .new > :global(svg) {
    transition: rotate 0.25s var(--glide);
  }

  .asking .new > :global(svg) {
    rotate: 45deg;
  }

  .play > :global(svg) {
    width: calc(70 * var(--u));
  }

  .renew {
    width: auto;
    height: calc(84 * var(--u));
    margin: calc(32 * var(--u)) 0;
    padding: 0 calc(44 * var(--u));
    font-size: max(16px, calc(26 * var(--u)));
  }

  span {
    display: flex;
    align-items: center;
    gap: calc(4 * var(--u));
    margin-top: calc(-6 * var(--u));
  }

  @media (hover: hover) {
    .play:hover {
      scale: 1.03;
    }

    .new:hover {
      background: var(--chip-lit);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .go {
      flex-direction: row-reverse;
      gap: calc(10 * var(--u));
    }

    .play {
      flex: 1;
      flex-direction: row;
      gap: calc(10 * var(--u));
      width: auto;
      height: max(48px, calc(64 * var(--u)));
      font-size: max(16px, calc(19 * var(--u)));
    }

    .play > :global(svg) {
      width: calc(29 * var(--u));
    }

    .renew {
      margin: 0;
      padding: 0 calc(12 * var(--u));
    }

    .new {
      width: max(48px, calc(64 * var(--u)));
      height: max(48px, calc(64 * var(--u)));
    }

    span {
      margin: 0;
    }
  }

  :global([data-layout~='turned']) :is(.play, .new) {
    height: max(44px, calc(54 * var(--u)));
  }

  :global([data-layout~='turned']) .new {
    width: max(44px, calc(54 * var(--u)));
  }
</style>
