<script lang="ts">
  import Rope from './Rope.svelte';

  let { hold }: { hold: 'apart' | 'near' | 'tied' } = $props();
</script>

<div class={['pair', hold]}>
  <div class="right"><Rope name="pair-right" /></div>
  <div class="left"><Rope name="pair-left" /></div>
  <div class="knot"><Rope name="pair" /></div>
</div>

<style>
  .pair {
    --un: calc(95 * var(--u));

    position: absolute;
    top: calc(50cqh - 112 * var(--u) - 3.5 * var(--un));
    left: calc(50cqw - 15 * var(--un));
    width: calc(30 * var(--un));
    height: calc(7 * var(--un));
  }

  .pair > div {
    position: absolute;
    inset: 0;
    transition:
      transform 1.1s var(--glide),
      opacity 0.35s ease;
  }

  .pair :global(img) {
    width: 100%;
    height: 100%;
  }

  .left {
    transform: translateX(-7.6%);
  }

  .right {
    transform: translateX(7.6%);
  }

  .near .left {
    animation: reach-left 2.6s ease-in-out infinite alternate;
  }

  .near .right {
    animation: reach-right 2.6s ease-in-out infinite alternate;
  }

  .knot,
  .tied .left,
  .tied .right {
    opacity: 0;
  }

  .tied > div {
    transform: none;
    animation: none;
  }

  .tied .knot {
    opacity: 1;
  }

  @keyframes reach-left {
    from {
      transform: translateX(-7.2%);
    }
    to {
      transform: translateX(-5.4%);
    }
  }

  @keyframes reach-right {
    from {
      transform: translateX(7.2%);
    }
    to {
      transform: translateX(5.4%);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .pair {
    --un: calc(54 * var(--u));

    top: calc(min(286 * var(--u), 100cqh - 552 * var(--u)) - 3.5 * var(--un));
    rotate: -38deg;
  }

  :global([data-layout='tall']) .pair {
    --un: calc(66 * var(--u));
  }

  :global([data-layout~='turned']) .pair {
    --un: calc(42 * var(--u));

    top: calc(50cqh - 62 * var(--u) - 3.5 * var(--un));
  }
</style>
