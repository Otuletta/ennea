<script lang="ts" module>
  export interface Hung {
    id: number;
    name: string;
    color: number;
    isTied: boolean;
    detail?: string;
    offer?: string;
    reach?: number;
    isAway?: boolean;
    label?: string;
    onpick?: () => void;
  }
</script>

<script lang="ts">
  import { fade } from 'svelte/transition';

  import { layout } from '../layout/layout.svelte';
  import { theme } from '../theme/theme.svelte';
  import { MOST_IN_LINE, arrange } from './hanging';
  import { keepShown, ropeImage } from './images';
  import Rope from './Rope.svelte';

  const COLUMNS = 16;

  interface Props {
    ropes: Hung[];
    label: string;
    foot?: number;
  }

  let { ropes, label, foot }: Props = $props();

  let width = $state(0);
  let height = $state(0);

  const plan = $derived(
    arrange(
      ropes.map(({ reach }) => reach),
      { width, height },
      layout.isStacked || (layout.isTurned && ropes.length > MOST_IN_LINE),
    ),
  );

  $effect(() => keepShown('tied'));
  $effect(() => keepShown('loose'));
</script>

<div class="hanging" style:--foot={foot} bind:clientWidth={width} bind:clientHeight={height}>
  {#if width > 0}
    <ul aria-label={label}>
      {#each ropes as { id, name, color, isTied, detail, offer, isAway, label, onpick }, index (id)}
        {const seat = $derived(plan.seats[index]!)}
        <li class={{ away: isAway }} transition:fade={{ duration: 300 }}>
          <div
            class="rope"
            style:left="{seat.x}px"
            style:top="{seat.top}px"
            style:width="{seat.width}px"
            style:height="{seat.end - seat.top}px"
            style:--image="url({ropeImage(isTied ? 'tied' : 'loose', theme.painted)})"
            style:--size="{seat.width * COLUMNS}px {seat.length}px"
            style:--column="{-(color % COLUMNS) * seat.width}px"
          ></div>
          <svelte:element
            this={onpick ? 'button' : 'div'}
            class="who"
            role={onpick ? undefined : 'presentation'}
            aria-label={label}
            onclick={onpick}
            style:left="{seat.x}px"
            style:top="{seat.end + plan.gap}px"
            style:max-width="{seat.room}px"
            style:font-size="{plan.size}px"
          >
            <span class="name">{name}</span>
            {#if offer}
              <span class="offer">{offer}</span>
            {:else if detail !== undefined}
              <span class="detail">{detail}</span>
            {/if}
          </svelte:element>
        </li>
      {/each}
    </ul>
    {#if plan.bar !== null}
      <div class="bar" style:top="{plan.bar}px"><Rope name="end-flat" /></div>
    {/if}
  {/if}
</div>

<style>
  .hanging {
    position: absolute;
    top: 0;
    left: calc(50cqw - 190 * var(--u));
    width: calc(830 * var(--u));
    height: calc(50cqh + 400 * var(--u));
  }

  ul {
    position: absolute;
    inset: 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    transition: opacity 0.3s ease;
  }

  .away {
    opacity: 0.45;
  }

  .rope {
    position: absolute;
    overflow: hidden;
    background: var(--image) no-repeat var(--column) 100%;
    background-size: var(--size);
    translate: -50%;
    transition:
      left 0.6s var(--glide),
      width 0.6s var(--glide),
      height 0.8s var(--glide);
  }

  .who {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 44px;
    min-height: 44px;
    line-height: 1.2;
    white-space: nowrap;
    pointer-events: auto;
    translate: -50%;
    transition:
      left 0.6s var(--glide),
      top 0.8s var(--glide);
  }

  div.who {
    pointer-events: none;
  }

  .who > span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .detail {
    font-variant-numeric: tabular-nums;
    color: var(--soft);
  }

  .offer {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.25em;
  }

  .bar {
    position: absolute;
    left: calc(50% - 430 * var(--u));
    width: max(calc(1120 * var(--u)), calc(50cqw + 240 * var(--u)));
    translate: 0 -50%;
  }

  .bar > :global(img) {
    width: 100%;
  }

  @media (hover: hover) {
    button.who:hover .name {
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 0.25em;
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .hanging {
    left: 0;
    width: 100%;
    height: calc(100cqh - var(--bottom) - var(--foot, 236) * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .bar {
    left: calc(50% - 560 * var(--u));
    width: calc(1120 * var(--u));
  }

  :global([data-layout~='turned']) .bar {
    left: calc(-30 * var(--u));
  }

  :global([data-layout~='turned']) .hanging {
    left: calc(50cqw - 26 * var(--u));
    width: calc(406 * var(--u));
    height: calc(100cqh - var(--foot, 18) * var(--u));
  }
</style>
