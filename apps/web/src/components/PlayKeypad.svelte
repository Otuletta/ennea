<script lang="ts">
  import { DIGITS } from '../play/cells';
  import type { Play } from '../play/play.svelte';
  import { text } from '../text';
  import Icon from './Icon.svelte';
  import { land } from './transitions';

  const TILTS = [8, -7, 8, -7, 7, -8, 8, -7, 9];

  let {
    play,
    thawed = 1,
    sleeps = false,
  }: { play: Play; thawed?: number; sleeps?: boolean } = $props();

  const isResting = $derived(play.phase !== 'playing');
  const isAsleep = $derived(sleeps && play.phase === 'hidden');
  const isThawing = $derived(thawed < 1);
  const shown = $derived(Math.floor(thawed * DIGITS.length));

  const tiltOf = (digit: number) =>
    (TILTS[digit - 1]! * (play.isDark ? 9 : 9 - play.placed.get(digit)!)) / 9;

  const isComplete = (digit: number) => !isThawing && play.shownComplete.has(digit);
</script>

<div
  class={['keys', { resting: isResting, asleep: isAsleep, noting: play.noting }]}
  role="group"
  aria-label={text.digits}
>
  {#each DIGITS as digit, index (digit)}
    <button
      class={{
        complete: isComplete(digit),
        lit: !isThawing && digit === play.digit,
        blank: index >= shown,
      }}
      style:--order={index}
      style:--tilt="{tiltOf(digit).toFixed(1)}deg"
      disabled={isResting || isThawing}
      aria-label={isComplete(digit) ? text.complete(digit) : String(digit)}
      onclick={() => play.enter(digit)}
    >
      <b>{digit}</b>
      {#if isComplete(digit)}<i in:land><Icon name="check" size={22} /></i>{/if}
    </button>
  {/each}
</div>

<style>
  .keys {
    --part: numbers;

    display: grid;
    grid-template-columns: repeat(9, minmax(0, 1fr));
    height: 100%;
    font-family: var(--figures);
    font-size: calc(var(--digit) * var(--u));
    transition: opacity 0.3s ease;

    --digit: 100;
  }

  .resting {
    opacity: 0.4;
  }

  .asleep {
    opacity: 1;
  }

  button {
    position: relative;
    display: grid;
    place-items: center;
    min-width: 0;
    border-radius: calc(20 * var(--u));
    color: var(--figure);
  }

  button:nth-child(even) {
    color: var(--figure-even);
  }

  button::before {
    content: '';
    position: absolute;
    top: calc(50% + 0.29em);
    left: 50%;
    width: 0.62em;
    height: 0.16em;
    border-radius: 50%;
    background: radial-gradient(
      closest-side,
      color-mix(in srgb, var(--stand) 90%, transparent),
      color-mix(in srgb, var(--stand) 50%, transparent) 40%,
      color-mix(in srgb, var(--stand) 14%, transparent) 75%,
      transparent
    );
    translate: -50%;
    transition: opacity 0.3s ease;
  }

  b {
    position: relative;
    line-height: 1;
    rotate: var(--tilt);
    transform-origin: 50% 84%;
    transition:
      rotate 0.4s var(--settle),
      scale 0.4s var(--settle) calc(var(--order) * var(--wait, 0ms)),
      translate 0.4s var(--settle),
      color 0.25s ease,
      opacity 0.3s ease;
  }

  .lit:not(.complete) b {
    color: var(--figure-lit);
    rotate: 0deg;
    scale: 1.1;
    translate: 0 -3%;
  }

  .noting {
    --wait: 14ms;
  }

  .noting b {
    scale: 0.6;
  }

  .noting .lit:not(.complete) b {
    scale: 0.7;
  }

  .asleep b {
    rotate: 90deg;
    scale: 0.86;
    translate: 0 0.12em;
    transition-duration: 0.55s;
    transition-delay: calc(var(--order) * 28ms);
    transform-origin: 50% 50%;
  }

  .complete {
    cursor: default;
  }

  .complete::before {
    opacity: 0;
  }

  .complete b {
    opacity: 0.45;
    rotate: 0deg;
    scale: 0.46;
    translate: 0 -0.05em;
  }

  .complete i {
    position: absolute;
    top: calc(50% + 0.33em);
    color: var(--soft);
  }

  .blank > :is(b, i),
  .blank::before {
    opacity: 0;
  }

  @media (hover: hover) {
    button:enabled:not(.complete):hover b {
      rotate: 0deg;
      translate: 0 -4%;
    }
  }

  button:enabled:not(.complete):active b {
    rotate: 0deg;
    scale: 0.94;
  }

  .noting button:enabled:not(.complete):active b {
    scale: 0.56;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .keys {
    --digit: 60;

    height: max(60px, calc(80 * var(--u)));
  }

  :global([data-layout='tall']) .keys {
    --digit: 76;

    height: calc(96 * var(--u));
  }

  :global([data-layout~='turned']) .keys {
    --digit: 56;

    flex: 1;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    height: auto;
    min-height: 0;
  }
</style>
