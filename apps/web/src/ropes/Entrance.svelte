<script lang="ts">
  import Rope from './Rope.svelte';
</script>

<div class="entrance"><Rope name="entrance" /></div>

<style>
  .entrance {
    --un: calc(96 * var(--u));

    position: absolute;
    top: calc(50cqh + 50 * var(--u) - 8.225 * var(--un));
    left: calc(50cqw + 300 * var(--u) - 3.332 * var(--un));
    width: calc(7 * var(--un));
    height: calc(11.667 * var(--un));
  }

  .entrance > :global(img) {
    width: 100%;
    height: 100%;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .entrance {
    --un: calc(58 * var(--u));

    top: min(0px, calc(100cqh - (522 + var(--lift, 0)) * var(--u) - 8.225 * var(--un)));
    left: calc(50cqw + 40 * var(--u) - 3.332 * var(--un));
  }

  :global([data-layout~='turned']) .entrance {
    --un: calc(42 * var(--u));

    top: calc(50cqh + 24 * var(--u) - 8.225 * var(--un));
    left: calc(50cqw + 170 * var(--u) - 3.332 * var(--un));
  }
</style>
