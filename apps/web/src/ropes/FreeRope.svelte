<script lang="ts">
  import { layout } from '../layout/layout.svelte';
  import Rope from './Rope.svelte';
</script>

<div class="free"><Rope name={layout.isStacked ? 'free-upright' : 'free-flat'} /></div>

<style>
  .free {
    position: absolute;
    top: calc(50cqh - 413 * var(--u));
    left: calc(50cqw - 1600 * var(--u));
    width: calc(2200 * var(--u));
    height: calc(587 * var(--u));
  }

  .free > :global(img) {
    width: 100%;
    height: 100%;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .free {
    top: min(0px, calc(100cqh - 1314 * var(--u)));
    left: calc(50cqw - 184 * var(--u));
    width: calc(464 * var(--u));
    height: calc(1102 * var(--u));
  }

  :global([data-layout~='turned']) .free {
    top: calc(50cqh - 264 * var(--u));
    left: calc(50cqw - 944 * var(--u));
    width: calc(1344 * var(--u));
    height: calc(358 * var(--u));
  }
</style>
