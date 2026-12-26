<script lang="ts">
  import { fade } from 'svelte/transition';

  import type { Arsenal } from '../../../room/arsenal.svelte';

  let { arsenal }: { arsenal: Arsenal } = $props();

  const auras = $derived([
    ...(arsenal.feverLeft > 0 ? ['fever'] : []),
    ...arsenal.armed.filter((boost) => boost !== 'domino'),
  ]);
</script>

{#each auras as aura, index (aura)}
  <div
    class={['aura', aura]}
    aria-hidden="true"
    style:--inset={index}
    transition:fade={{ duration: 420 }}
  ></div>
{/each}

<style>
  @property --turn {
    syntax: '<angle>';
    inherits: false;
    initial-value: 0deg;
  }

  .aura {
    --width: calc(4 * var(--u));

    position: absolute;
    inset: calc(var(--inset) * 6 * var(--u));
    padding: var(--width);
    border-radius: calc((40 - var(--inset) * 6) * var(--u));
    background: conic-gradient(
      from var(--turn),
      var(--dim),
      var(--glare) 12%,
      var(--dim) 26% 50%,
      var(--glare) 62%,
      var(--dim) 76%
    );
    mask:
      linear-gradient(#000 0 0) content-box exclude,
      linear-gradient(#000 0 0);
    pointer-events: none;
    animation: turn 3.4s linear infinite;
  }

  .shield {
    --glare: var(--mine);
    --dim: color-mix(in srgb, var(--mine) 34%, transparent);
  }

  .mirror {
    --glare: var(--lens);
    --dim: color-mix(in srgb, var(--rest) 40%, transparent);

    animation-direction: reverse;
  }

  .fever {
    --width: calc(6 * var(--u));
    --glare: var(--gold);
    --dim: var(--fire);

    animation-duration: 1.3s;
  }

  @keyframes turn {
    to {
      --turn: 1turn;
    }
  }
</style>
