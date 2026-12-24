<script lang="ts">
  import { fade } from 'svelte/transition';

  import { areaOf, pointOf } from '../play/cells';
  import type { Play } from '../play/play.svelte';
  import { land } from './transitions';

  let { play }: { play: Play } = $props();

  const step = $derived(play.hint?.type === 'deduce' ? play.hint.step : null);
  const discarded = $derived(
    step?.conclusion.type === 'eliminate' ? step.conclusion.candidates : [],
  );
  const evidence = $derived(discarded.length > 0 ? step!.evidence.candidates : []);

  const percent = (cells: number) => `${(cells / 9) * 100}%`;
</script>

{#if step}
  <div class="marks" aria-hidden="true" transition:fade={{ duration: 260 }}>
    {#each step.evidence.houses as house, index (index)}
      {const area = $derived(areaOf(house))}
      <div
        class="house"
        style:left={percent(area.x)}
        style:top={percent(area.y)}
        style:width={percent(area.width)}
        style:height={percent(area.height)}
      ></div>
    {/each}

    <svg viewBox="0 0 9 9">
      {#each step.evidence.links as { from, to, kind }, index (index)}
        {const start = $derived(pointOf(from))}
        {const end = $derived(pointOf(to))}
        <line
          class={kind}
          x1={start.x}
          y1={start.y}
          x2={end.x}
          y2={end.y}
          pathLength="1"
          style:animation-delay="{index * 90}ms"
        />
      {/each}
    </svg>

    {#each evidence as candidate, index (index)}
      {const at = $derived(pointOf(candidate))}
      <span
        class="candidate"
        style:left={percent(at.x)}
        style:top={percent(at.y)}
        in:land={{ delay: 60 + index * 45 }}
      >
        {candidate.digit}
      </span>
    {/each}
    {#each discarded as candidate, index (index)}
      {const at = $derived(pointOf(candidate))}
      <span
        class="candidate discarded"
        style:left={percent(at.x)}
        style:top={percent(at.y)}
        in:land={{ delay: 420 + index * 60 }}
      >
        {candidate.digit}
      </span>
    {/each}
  </div>
{/if}

<style>
  .marks,
  svg {
    position: absolute;
    inset: 0;
  }

  .house {
    position: absolute;
    background: var(--beam);
    box-shadow: inset 0 0 0 1px var(--edge);
    border-radius: calc(20 * var(--u));
  }

  line {
    stroke: var(--ink);
    stroke-width: 0.022;
    stroke-dasharray: 1;
    animation: draw 0.4s ease-out backwards;
  }

  .weak {
    opacity: 0.45;
  }

  @keyframes draw {
    from {
      stroke-dashoffset: 1;
    }
  }

  .candidate {
    position: absolute;
    display: grid;
    place-items: center;
    width: calc(22 * var(--u));
    height: calc(22 * var(--u));
    margin: calc(-11 * var(--u)) 0 0 calc(-11 * var(--u));
    border-radius: 50%;
    background: var(--lens);
    color: var(--lens-ink);
    font-size: calc(16 * var(--u));
    font-weight: 700;
    line-height: 1;
  }

  .discarded {
    background: var(--amber);
    color: var(--amber-ink);
  }

  :global([data-layout~='phone']) .candidate {
    width: calc(27 * var(--u));
    height: calc(27 * var(--u));
    margin: calc(-13.5 * var(--u)) 0 0 calc(-13.5 * var(--u));
    font-size: calc(20 * var(--u));
  }
</style>
