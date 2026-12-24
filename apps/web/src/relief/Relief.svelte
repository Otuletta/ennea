<script lang="ts">
  import type { Level } from '@sudoku/model';

  import { theme } from '../theme/theme.svelte';
  import { relief } from './relief';

  let { level }: { level: Level } = $props();

  $effect(() => relief.show(level));
  $effect(() => relief.light(theme.painted === 'dark'));

  function follow({ pointerType, clientX, clientY }: PointerEvent) {
    if (pointerType !== 'mouse') return;
    relief.follow((clientX / innerWidth) * 2 - 1, (clientY / innerHeight) * 2 - 1);
  }
</script>

<svelte:window onpointermove={follow} onresize={() => relief.resize()} />

<div aria-hidden="true" {@attach (place) => relief.mount(place)}></div>

<style>
  div,
  div :global(canvas) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
</style>
