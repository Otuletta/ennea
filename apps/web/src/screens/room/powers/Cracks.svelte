<script lang="ts">
  import { fade } from 'svelte/transition';

  const CRACKS = [
    'M0 1.2 1.1 1.5 1.7 2.6 2.9 2.9M1.1 1.5 2 .9M1.7 2.6 1.4 3.7',
    'M9 7.6 7.8 7.2 7.3 6 6 5.8M7.8 7.2 7 8.1M7.3 6 7.8 4.9',
    'M6.9 0 6.6 1.2 7.5 2.1 7.2 3.2M6.6 1.2 5.5 1.6',
    'M1.8 9 2.2 7.7 1.3 6.8 1.6 5.6M2.2 7.7 3.4 7.4',
    'M9 1.9 8.1 2.4M0 5.2 .8 4.8M4.4 9 4.6 8.1',
  ];
</script>

<div class="ice" aria-hidden="true" transition:fade={{ duration: 500 }}>
  <svg viewBox="0 0 9 9">
    {#each CRACKS as crack, index (crack)}
      <path d={crack} pathLength="1" style:--order={index} />
    {/each}
  </svg>
</div>

<style>
  .ice {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow:
      inset 0 0 calc(80 * var(--u)) var(--frost),
      inset 0 0 0 calc(3 * var(--u)) color-mix(in srgb, var(--mine) 50%, transparent);
    pointer-events: none;
  }

  svg {
    width: 100%;
    height: 100%;
  }

  path {
    fill: none;
    stroke: var(--mine);
    stroke-width: 0.032;
    stroke-linejoin: round;
    stroke-dasharray: 1;
    animation: crack 5s steps(9) calc(var(--order) * 2.6s) backwards;
  }

  @keyframes crack {
    from {
      stroke-dashoffset: 1;
    }
  }
</style>
