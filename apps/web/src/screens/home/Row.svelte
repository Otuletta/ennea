<script lang="ts">
  import { untrack } from 'svelte';
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  import { figureOf } from '../../components/figures';
  import { layout, type LayoutName } from '../../layout/layout.svelte';
  import { sound } from '../../sound/sound.svelte';
  import { rowOf, type Frame, type Pick } from './row';

  const FRAMES: Record<LayoutName, Frame> = {
    wide: { from: -332, to: 656, size: 196, gap: 13 },
    tall: { from: -258, to: 258, size: 110, gap: 6 },
    'phone upright': { from: -179, to: 179, size: 76, gap: 4 },
    'phone turned': { from: -340, to: 340, size: 132, gap: 10 },
  };
  const COLORS = ['blue', 'navy', 'blue', 'navy', 'sand', 'blue', 'navy', 'blue', 'navy'];
  const HOP = 0.3;
  const HOP_TIME = 170;
  const DROP = { height: 0.7, turn: 24, wait: 60, step: 45 };

  let { pick, pull = 0 }: { pick: Pick; pull?: number } = $props();

  const id = $props.id();
  const frame = $derived(FRAMES[layout.name]);
  const row = $derived(rowOf(pick, frame));
  const blur = $derived(frame.size * 0.07);
  const shade = $derived(frame.size * 0.2);

  const isFirst = untrack(
    () => !prefersReducedMotion.current && document.documentElement.dataset.transition !== 'screen',
  );
  const figures = untrack(() =>
    row.map((standing, index) => {
      const pace = { stiffness: 0.1 - index * 0.004, damping: 0.62 };
      return {
        standing: new Spring(standing, pace),
        drop: new Spring(isFirst ? 1 : 0, pace),
        hop: new Spring(0, { stiffness: 0.14, damping: 0.7 }),
      };
    }),
  );
  let shownSize = untrack(() => frame.size);
  let shownPick = untrack(() => pick);

  $effect(() => {
    if (!isFirst) return;
    const timers = figures.map(({ drop }, index) =>
      setTimeout(() => void drop.set(0), DROP.wait + index * DROP.step),
    );
    return () => timers.forEach(clearTimeout);
  });

  $effect(() => {
    if (pick === shownPick) return;
    shownPick = pick;
    const standing = untrack(() => row.toSorted((one, other) => one.x - other.x));
    sound.play('row', { standing });
  });

  $effect(() => {
    const isStill = prefersReducedMotion.current || shownSize !== frame.size;
    const timers = row.map((standing, index) => {
      const figure = figures[index]!;
      const way = untrack(() => Math.abs(standing.x - figure.standing.current.x));
      void figure.standing.set(standing, { instant: isStill });
      if (isStill || way < frame.size * 0.3) return undefined;
      void figure.hop.set(Math.min(way * 0.2, frame.size * HOP));
      return setTimeout(() => void figure.hop.set(0), HOP_TIME);
    });
    shownSize = frame.size;
    return () => {
      timers.forEach(clearTimeout);
      for (const { hop } of figures) void hop.set(0);
    };
  });
</script>

<svg
  class="row"
  aria-hidden="true"
  viewBox="{frame.from} {shade - frame.size} {frame.to - frame.from} {frame.size}"
  style:--from={frame.from}
  style:--rise={frame.size - shade}
  style:--wide={frame.to - frame.from}
  style:--high={frame.size}
  style:transform="translateX({pull}px)"
>
  <defs>
    {#each ['blue', 'navy', 'sand'] as color (color)}
      <linearGradient
        id="{id}-{color}"
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        y1={-frame.size * 0.4}
        y2={frame.size * 0.4}
      >
        <stop offset="0" stop-color="var(--{color}-0)" />
        <stop offset="1" stop-color="var(--{color}-1)" />
      </linearGradient>
    {/each}
    <radialGradient id="{id}-shade">
      <stop offset="0" stop-color="var(--stand)" stop-opacity="0.9" />
      <stop offset="0.4" stop-color="var(--stand)" stop-opacity="0.55" />
      <stop offset="0.75" stop-color="var(--stand)" stop-opacity="0.14" />
      <stop offset="1" stop-color="var(--stand)" stop-opacity="0" />
    </radialGradient>
  </defs>
  {#each figures as { standing, drop, hop }, index (index)}
    {const { x, reach } = $derived(standing.current)}
    {const height = $derived(Math.max(0, hop.current) / frame.size)}
    <ellipse
      cy={blur * 0.7}
      rx="1"
      ry={blur}
      fill="url(#{id}-shade)"
      opacity={Math.max(0, 1 - drop.current) * (1 - height * 1.6)}
      transform="translate({x}) scale({(reach + blur * 0.6) * (1 - height)} 1)"
    />
  {/each}
  {#each figures as { standing, drop, hop }, index (index)}
    {const digit = index + 1}
    {const { x, y, tilt, scale } = $derived(standing.current)}
    {const fall = $derived(drop.current)}
    {const figure = $derived(figureOf(digit, frame.size))}
    <g
      opacity={Math.min(1, Math.max(0, 1.4 - fall * 1.4))}
      transform="translate({x} {y - hop.current - fall * DROP.height * frame.size}) rotate({tilt +
        fall * (digit % 2 ? DROP.turn : -DROP.turn)}) scale({scale})"
    >
      <text x={figure.dx} y={figure.dy} font-size={frame.size} fill="url(#{id}-{COLORS[index]})">
        {digit}
      </text>
    </g>
  {/each}
</svg>

<style>
  .row {
    --part: numbers;

    position: absolute;
    top: calc(var(--floor) - var(--rise) * var(--u));
    left: calc(50% + var(--from) * var(--u));
    width: calc(var(--wide) * var(--u));
    height: calc(var(--high) * var(--u));
    overflow: visible;
    font-family: var(--figures);
    pointer-events: none;
  }
</style>
