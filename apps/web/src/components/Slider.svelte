<script lang="ts">
  import { hasSystemKey } from '../play/keyboard';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  const HIGHEST = 100;

  interface Props {
    label: string;
    icon: IconName;
    value: number;
    step: number;
    isAsleep?: boolean;
    onslide: (value: number) => void;
  }

  let { label, icon, value, step, isAsleep = false, onslide }: Props = $props();

  let rail: HTMLElement;

  function slideTo(wanted: number) {
    const next = Math.min(HIGHEST, Math.max(0, Math.round(wanted / step) * step));
    if (next !== value) onslide(next);
  }

  function drag(event: PointerEvent) {
    if (event.type === 'pointerdown') rail.setPointerCapture(event.pointerId);
    if (!rail.hasPointerCapture(event.pointerId)) return;
    const { left, width } = rail.getBoundingClientRect();
    slideTo(((event.clientX - left) / width) * HIGHEST);
  }

  function press(event: KeyboardEvent) {
    const wanted = {
      ArrowLeft: value - step,
      ArrowDown: value - step,
      ArrowRight: value + step,
      ArrowUp: value + step,
      PageDown: value - 4 * step,
      PageUp: value + 4 * step,
      Home: 0,
      End: HIGHEST,
    }[event.code];
    if (wanted === undefined || hasSystemKey(event)) return;
    event.preventDefault();
    slideTo(wanted);
  }
</script>

<div class={['slider', { asleep: isAsleep }]}>
  <Icon name={icon} size={24} />
  <div class="reach">
    <div
      bind:this={rail}
      class="rail"
      role="slider"
      tabindex="0"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={HIGHEST}
      aria-valuenow={value}
      style:--at="{value}%"
      onpointerdown={drag}
      onpointermove={drag}
      onkeydown={press}
    >
      <i></i>
      <span></span>
    </div>
  </div>
</div>

<style>
  .slider {
    --knob: max(20px, calc(24 * var(--u)));
    --thick: max(5px, calc(6 * var(--u)));

    display: flex;
    align-items: center;
    gap: calc(8 * var(--u));
    min-width: 0;
    height: max(44px, calc(46 * var(--u)));
    color: var(--soft);
  }

  .slider > :global(svg) {
    flex: none;
    width: max(20px, calc(24 * var(--u)));
  }

  .reach {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0 calc(var(--knob) / 2);
  }

  .rail {
    position: relative;
    height: 100%;
    cursor: pointer;
    outline: none;
    touch-action: none;
  }

  .rail::before,
  i {
    content: '';
    position: absolute;
    top: calc(50% - var(--thick) / 2);
    left: calc(var(--knob) / -2);
    height: var(--thick);
    border-radius: 9px;
  }

  .rail::before {
    right: calc(var(--knob) / -2);
    background: var(--rule);
  }

  i {
    width: calc(var(--at) + var(--knob) / 2);
    background: var(--blue-1);
    transition: background 0.25s ease;
  }

  span {
    position: absolute;
    top: 50%;
    left: var(--at);
    width: var(--knob);
    height: var(--knob);
    border-radius: 50%;
    background: var(--ink);
    translate: -50% -50%;
    transition: background 0.25s ease;
  }

  .asleep i {
    background: transparent;
  }

  .asleep span {
    background: var(--soft);
  }

  .rail:focus-visible span {
    outline: 2px solid var(--ink);
    outline-offset: 3px;
  }
</style>
