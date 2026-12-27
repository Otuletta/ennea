<script lang="ts">
  import type { Snippet } from 'svelte';

  import { BODY, lineUp, lineUpAcross, type Figure, type Lineup } from './lineup';

  type Room = readonly [width: number, height: number];

  interface Props {
    figures: readonly Figure[];
    size?: number;
    across?: Room;
    within?: Room;
    gap?: number;
    still?: boolean;
    label?: string;
    children?: Snippet<[Lineup]>;
  }

  let {
    figures,
    size = BODY,
    across,
    within,
    gap = 6,
    still = false,
    label,
    children,
  }: Props = $props();

  const fitted = $derived.by(() => {
    if (across) return lineUpAcross(figures, across, gap);
    const lineup = lineUp(figures, gap);
    if (!within) return { lineup, size };
    const [width, height] = within;
    return { lineup, size: BODY * Math.min(width / lineup.width, height / lineup.height) };
  });
  const lineup = $derived(fitted.lineup);
  const body = $derived(fitted.size);
  const stroke = $derived.by(() => {
    if (body > 220) return { width: 0.8, dashes: '2.3 1.9' };
    return body < 90
      ? { width: Math.min(3.2, 105 / body), dashes: 'none' }
      : { width: 1.2, dashes: '3 2.6' };
  });
</script>

<svg
  class={{ still }}
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : true}
  viewBox="0 {-lineup.height} {lineup.width} {lineup.height}"
  preserveAspectRatio="xMidYMax meet"
  style:--wide={(lineup.width * body) / BODY}
  style:--high={(lineup.height * body) / BODY}
  style:--line={stroke.width}
  style:--dashes={stroke.dashes}
>
  {#each lineup.placed as { figure, x, y, tilt, scale, reach, baseline, glyphs }, index (index)}
    <g class="figure" style:--index={index}>
      {#if !figure.look && !figure.isFlat}
        <ellipse cx={x} cy="2.4" rx={reach * 1.12 + 3} ry={3.4 + 1.8 * scale} />
      {/if}
      <g
        class={[figure.look, figure.color ? undefined : (figure.ink ?? 'blue')]}
        style:fill={!figure.look && figure.color
          ? `color-mix(in srgb, ${figure.color} 86%, var(--deep))`
          : undefined}
        transform="translate({x} {y}) rotate({tilt}) skewX({-(
          figure.lean ?? 0
        )}) scale({figure.isMirrored ? -scale : scale} {scale})"
      >
        {#each glyphs as { glyph, x }, at (at)}
          <text {x} y={baseline} font-size={BODY}>{glyph}</text>
        {/each}
      </g>
    </g>
  {/each}
  {@render children?.(lineup)}
</svg>

<style>
  svg {
    display: block;
    flex: 0 1 auto;
    min-height: 0;
    width: calc(var(--wide) * var(--u));
    height: calc(var(--high) * var(--u));
    overflow: visible;
    font-family: var(--figures);
    pointer-events: none;
  }

  ellipse {
    fill: url(#figure-shade);
  }

  .blue text {
    fill: url(#figure-blue);
  }

  .navy text {
    fill: url(#figure-navy);
  }

  .sand text {
    fill: url(#figure-sand);
  }

  .faint text {
    fill: var(--soft);
    opacity: 0.38;
  }

  .dashed text {
    fill: none;
    stroke: var(--soft);
    stroke-width: calc(var(--line) * 1px);
    stroke-dasharray: var(--dashes);
  }

  .figure {
    animation: drop 0.62s var(--bounce) both;
    animation-delay: calc(60ms + min(var(--index), 12) * 40ms);
  }

  .still .figure {
    animation: none;
  }

  @keyframes drop {
    from {
      opacity: 0;
      transform: translateY(-24px);
    }
  }
</style>
