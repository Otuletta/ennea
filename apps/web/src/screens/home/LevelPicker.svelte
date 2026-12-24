<script lang="ts">
  import type { Level } from '@sudoku/model';

  import { layout } from '../../layout/layout.svelte';
  import { LEVELS, LEVEL_DETAILS, text } from '../../text/es';

  interface Props {
    level: Level;
    onstep: (step: 1 | -1) => void;
    onpick: (level: Level) => void;
    onplay: () => void;
  }

  let { level, onstep, onpick, onplay }: Props = $props();

  const ITEMS = Object.keys(LEVELS) as Level[];
  const STEPS: Record<string, 1 | -1> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
  };

  let group: HTMLElement;
  let widths = $state<number[]>(ITEMS.map(() => 0));

  const chosen = $derived(ITEMS.indexOf(level));
  const starts = $derived(
    widths.map((_, index) => widths.slice(0, index).reduce((sum, width) => sum + width, 0)),
  );
  const centers = $derived(starts.map((start, index) => start + widths[index]! / 2));

  const wheel = $derived(
    ITEMS.map((_, index) => {
      const steps = index - chosen;
      const away = (centers[index]! - centers[chosen]!) * 0.9;
      return {
        translate: `calc(-50% + ${away}px + ${steps * 5} * var(--u))`,
        scale: steps === 0 ? 1 : 0.72,
        opacity: steps === 0 ? 1 : Math.max(0, 0.84 - 0.22 * Math.abs(steps)),
      };
    }),
  );
  const places = $derived(layout.isUpright ? wheel : []);

  $effect(() => {
    const current = group.querySelectorAll('button')[chosen];
    if (group.contains(document.activeElement)) current?.focus();
  });

  function steer(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const { target } = event;
    const step = STEPS[event.key];
    if (step) onstep(step);
    else if (event.key === 'Enter' && (target === document.body || group.contains(target as Node)))
      onplay();
    else return;
    event.preventDefault();
  }
</script>

<svelte:window onkeydown={steer} />

<div class="levels" role="radiogroup" aria-label={text.levels} bind:this={group}>
  {#if !layout.isUpright}
    <i style:left="{starts[chosen]}px" style:width="{widths[chosen]}px"></i>
  {/if}
  {#each ITEMS as item, index (item)}
    <button
      role="radio"
      aria-checked={item === level}
      tabindex={item === level ? 0 : -1}
      title={LEVEL_DETAILS[item]}
      bind:offsetWidth={widths[index]}
      style:translate={places[index]?.translate}
      style:scale={places[index]?.scale}
      style:opacity={places[index]?.opacity}
      onclick={() => onpick(item)}
    >
      {LEVELS[item]}
    </button>
  {/each}
</div>

<style>
  .levels {
    position: relative;
    display: flex;
  }

  i {
    position: absolute;
    top: 0;
    height: 100%;
    border-radius: calc(40 * var(--u));
    background: color-mix(in srgb, var(--ink) 13%, transparent);
    transition:
      left 0.5s var(--glide),
      width 0.5s var(--glide);
  }

  button {
    position: relative;
    height: calc(72 * var(--u));
    padding: 0 calc(25 * var(--u));
    border-radius: calc(40 * var(--u));
    font-size: max(14px, calc(22 * var(--u)));
    font-weight: 500;
    white-space: nowrap;
    color: var(--soft);
    transition: color 0.3s ease;
  }

  button[aria-checked='true'] {
    color: var(--ink);
  }

  @media (hover: hover) {
    button:hover {
      color: var(--ink);
    }
  }

  :global([data-layout='tall']) button {
    flex: auto;
    padding: 0 calc(16 * var(--u));
  }

  :global([data-layout~='turned']) button {
    height: max(44px, calc(54 * var(--u)));
    padding: 0 calc(12 * var(--u));
    font-size: max(13px, calc(18 * var(--u)));
  }

  :global([data-layout~='upright']) {
    .levels {
      height: max(44px, calc(70 * var(--u)));
      margin: 0 calc(-24 * var(--u));
      overflow: hidden;
    }

    button {
      position: absolute;
      left: 50%;
      height: 100%;
      padding: 0 calc(10 * var(--u));
      font-size: calc(47 * var(--u));
      font-weight: 400;
      letter-spacing: -0.02em;
      color: var(--ink);
      transition:
        translate 0.5s var(--glide),
        scale 0.5s var(--glide),
        opacity 0.4s ease;
    }
  }
</style>
