<script lang="ts">
  import type { Snippet } from 'svelte';
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  import { DIGITS } from '../play/cells';
  import type { Play } from '../play/play.svelte';
  import { text } from '../text/es';
  import DigitFace from './DigitFace.svelte';

  const FIRST_CHIP = 45;
  const PITCH = 72;
  const RIM = 1.6;

  let { play, children }: { play: Play; children?: Snippet } = $props();

  const isPlaying = $derived(play.phase === 'playing');
  const radius = $derived(play.digit === null ? 0 : play.noting ? 27 : 37);

  const position = new Spring(4, { stiffness: 0.18, damping: 0.68 });
  const size = new Spring(0, { stiffness: 0.18, damping: 0.68 });

  const rim = $derived(circle(size.current));
  const shape = $derived(circle(size.current - RIM));

  function circle(radius: number): string {
    const center = FIRST_CHIP + position.current * PITCH;
    return `circle(calc(${Math.max(0, radius)} * var(--u)) at calc(${center} * var(--u)) 50%)`;
  }

  $effect(() => {
    const instant = prefersReducedMotion.current;
    size.set(radius, { instant });
    if (play.digit !== null) position.set(play.digit - 1, { instant });
  });
</script>

<div
  class={['dock', { noting: play.noting, resting: !isPlaying }]}
  role="group"
  aria-label={text.digits}
>
  {#each DIGITS as digit (digit)}
    <button
      class={{ complete: play.shownComplete.has(digit) }}
      disabled={!isPlaying}
      aria-label={play.isDark ? String(digit) : text.digit(digit, 9 - play.placed.get(digit)!)}
      onclick={() => play.enter(digit)}
    >
      <DigitFace {digit} isComplete={play.shownComplete.has(digit)} />
    </button>
  {/each}
  <div class="rim" aria-hidden="true" style:clip-path={rim}></div>
  <div class="lens" aria-hidden="true" style:clip-path={shape}>
    {#each DIGITS as digit (digit)}
      <span><DigitFace {digit} isComplete={play.shownComplete.has(digit)} /></span>
    {/each}
  </div>
  {@render children?.()}
</div>

<style>
  .dock {
    position: relative;
    display: flex;
    gap: calc(10 * var(--u));
    padding: calc(8 * var(--u)) calc(14 * var(--u));
    border-radius: calc(48 * var(--u));
    background: var(--slab);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair);
    font-size: calc(27 * var(--u));
    line-height: 1;
    transition:
      opacity 0.3s ease,
      font-size 0.35s var(--bounce);
  }

  .noting {
    font-size: calc(18 * var(--u));
    font-weight: 600;
  }

  .resting {
    opacity: 0.35;
  }

  button,
  span {
    display: grid;
    place-items: center;
    width: calc(62 * var(--u));
    height: calc(62 * var(--u));
    border-radius: 50%;
  }

  button {
    transition:
      background 0.2s ease,
      opacity 0.3s ease;
  }

  @media (hover: hover) {
    button:enabled:not(.complete):hover {
      background: var(--chip);
    }
  }

  .complete {
    cursor: default;
  }

  .rim,
  .lens {
    position: absolute;
    inset: calc(-6 * var(--u)) 0;
    pointer-events: none;
  }

  .rim {
    background: var(--focus-rim);
  }

  .lens {
    display: flex;
    align-items: center;
    gap: inherit;
    padding: 0 calc(14 * var(--u));
    background: var(--focus);
    color: var(--focus-ink);
    font-size: 1.2em;
  }
</style>
