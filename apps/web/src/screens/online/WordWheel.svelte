<script lang="ts" generics="Id extends string">
  import { untrack } from 'svelte';
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  import { layout } from '../../layout/layout.svelte';
  import { sound } from '../../sound/sound.svelte';

  interface Props {
    label: string;
    words: readonly { id: Id; title: string }[];
    value: Id;
    toRight?: boolean;
    endless?: boolean;
    onturn: (id: Id) => void;
  }

  const SHAPES = {
    wide: { rises: [0, 98, 162, 216, 250], scales: [1, 0.5, 0.42, 0.36, 0.3], below: 12, step: 90 },
    stacked: {
      rises: [0, 48, 87, 122, 150],
      scales: [1, 0.72, 0.63, 0.56, 0.5],
      below: 0,
      step: 46,
    },
    turned: {
      rises: [0, 46, 80, 108, 126],
      scales: [1, 0.56, 0.48, 0.42, 0.36],
      below: 4,
      step: 44,
    },
  };
  const OPACITIES = [1, 1, 0.8, 0.62, 0];
  const WHEEL_PAUSE = 150;
  const NUDGE = 4;

  let { label, words, value, toRight = false, endless = false, onturn }: Props = $props();

  let wheel: HTMLElement;
  let grip: { id: number; y: number; from: number; hasMoved: boolean } | null = null;
  let lastTurn = 0;

  const at = $derived(words.findIndex(({ id }) => id === value));
  const shape = $derived(
    layout.isTurned ? SHAPES.turned : layout.isStacked ? SHAPES.stacked : SHAPES.wide,
  );
  const place = new Spring(
    untrack(() => at),
    { stiffness: 0.13, damping: 0.74 },
  );
  const items = $derived(
    words.map(({ id, title }, index) => {
      const offset = away(index, place.current);
      const distance = Math.abs(offset);
      return {
        id,
        title,
        isNear: distance < 3.5,
        opacity: along(OPACITIES, distance),
        scale: along(shape.scales, distance),
        rise:
          Math.sign(offset) * along(shape.rises, distance) +
          Math.min(1, Math.max(0, offset)) * shape.below,
      };
    }),
  );

  $effect(() => {
    const target =
      place.target +
      away(
        at,
        untrack(() => place.target),
      );
    void place.set(target, { instant: prefersReducedMotion.current });
  });

  function away(index: number, from: number): number {
    const offset = index - from;
    return endless ? offset - Math.round(offset / words.length) * words.length : offset;
  }

  function along(values: number[], distance: number): number {
    const step = Math.min(values.length - 2, Math.floor(distance));
    const share = Math.min(1, distance - step);
    return values[step]! + (values[step + 1]! - values[step]!) * share;
  }

  function near(position: number): number {
    const index = Math.round(position);
    if (endless) return ((index % words.length) + words.length) % words.length;
    return Math.min(words.length - 1, Math.max(0, index));
  }

  function turnTo(index: number) {
    const { id } = words[near(index)]!;
    if (id === value) return;
    sound.play('turn');
    onturn(id);
  }

  function roll(event: WheelEvent) {
    event.preventDefault();
    if (Math.abs(event.deltaY) < NUDGE || event.timeStamp - lastTurn < WHEEL_PAUSE) return;
    lastTurn = event.timeStamp;
    turnTo(at + Math.sign(event.deltaY));
  }

  function hold({ pointerId: id, clientY: y }: PointerEvent) {
    grip = { id, y, from: place.target, hasMoved: false };
  }

  function drag(event: PointerEvent) {
    if (!grip || grip.id !== event.pointerId) return;
    const moved = grip.y - event.clientY;
    if (!grip.hasMoved && Math.abs(moved) < NUDGE * 2) return;
    if (!grip.hasMoved) wheel.setPointerCapture(event.pointerId);
    grip.hasMoved = true;
    const unit = wheel.offsetHeight / (shape.rises[3]! * 2.6);
    const position = grip.from + moved / (shape.step * unit);
    const last = words.length - 1;
    void place.set(endless ? position : Math.min(last + 0.4, Math.max(-0.4, position)));
  }

  function release() {
    const held = grip;
    grip = null;
    if (!held?.hasMoved) return;
    const chosen = near(place.target);
    void place.set(place.target + away(chosen, place.target));
    turnTo(chosen);
  }

  function choose(index: number, event: MouseEvent) {
    turnTo(index);
    if (event.detail === 0) return;
    (event.currentTarget as HTMLElement).focus({ preventScroll: true });
  }

  function press(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    turnTo(at + step);
    requestAnimationFrame(() =>
      wheel.querySelector<HTMLElement>('[aria-checked=true]')?.focus({ preventScroll: true }),
    );
  }
</script>

<div
  bind:this={wheel}
  class={{ right: toRight }}
  role="radiogroup"
  tabindex="-1"
  aria-label={label}
  onkeydown={press}
  onpointerdown={hold}
  onpointermove={drag}
  onpointerup={release}
  onpointercancel={release}
  {@attach (element) => {
    element.addEventListener('wheel', roll, { passive: false });
    return () => element.removeEventListener('wheel', roll);
  }}
>
  {#each items as { id, title, isNear, opacity, scale, rise }, index (id)}
    <button
      class={{ far: !isNear }}
      role="radio"
      aria-checked={id === value}
      tabindex={id === value ? 0 : -1}
      style:opacity
      style:transform="translateY(calc({rise} * var(--u))) scale({scale})"
      onclick={(event) => choose(index, event)}
    >
      {title}
    </button>
  {/each}
</div>

<style>
  div {
    position: relative;
    height: 100%;
    outline: none;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
  }

  button {
    position: absolute;
    top: 50%;
    left: 0;
    height: calc(118 * var(--u));
    margin-top: calc(-59 * var(--u));
    color: var(--soft);
    font-size: calc(84 * var(--u));
    font-weight: 300;
    line-height: 1.1;
    letter-spacing: -0.04em;
    white-space: nowrap;
    transform-origin: 0 50%;
    transition: color 0.3s ease;
    will-change: transform, opacity;
  }

  .right button {
    right: 0;
    left: auto;
    transform-origin: 100% 50%;
  }

  [aria-checked='true'] {
    z-index: 1;
    color: var(--ink);
  }

  .far {
    pointer-events: none;
  }

  @media (hover: hover) {
    button:hover {
      color: var(--ink);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) button {
    height: calc(72 * var(--u));
    margin-top: calc(-36 * var(--u));
    font-size: calc(28 * var(--u));
  }

  :global([data-layout~='turned']) button {
    height: calc(60 * var(--u));
    margin-top: calc(-30 * var(--u));
    font-size: calc(36 * var(--u));
  }
</style>
