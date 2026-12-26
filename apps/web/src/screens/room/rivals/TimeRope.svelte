<script lang="ts">
  import Rope from '../../../ropes/Rope.svelte';

  const FULL = 0.96;

  let { left }: { left: number } = $props();
</script>

<div class="time" aria-hidden="true">
  <div style:left="{left * FULL * 100}%"><Rope name="time" /></div>
</div>

<style>
  .time {
    position: absolute;
    top: calc(25vh - 215 * var(--u));
    left: 0;
    width: 100vw;
    height: calc(60 * var(--u));
    overflow: hidden;
    pointer-events: none;
  }

  .time > div {
    position: absolute;
    top: 50%;
    width: max(calc(1750 * var(--u)), 110vw);
    translate: -98.4% -50%;
    transition: left 0.3s linear;
  }

  .time :global(img) {
    display: block;
    width: 100%;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .time {
    top: 0;
    left: calc(-10 * var(--u));
    height: calc(30 * var(--u));

    & > div {
      width: calc(620 * var(--u));
    }
  }

  :global([data-layout~='turned']) .time {
    top: 0;
    height: calc(16 * var(--u));

    & > div {
      width: calc(900 * var(--u));
    }
  }
</style>
