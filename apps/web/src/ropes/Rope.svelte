<script lang="ts">
  import type { HTMLImgAttributes } from 'svelte/elements';

  import { theme } from '../theme/theme.svelte';
  import { keepShown, ropeImage, type RopeName } from './images';

  let { name, ...rest }: { name: RopeName } & HTMLImgAttributes = $props();

  $effect(() => keepShown(name));
</script>

<img
  src={ropeImage(name, theme.painted)}
  alt=""
  aria-hidden="true"
  draggable="false"
  decoding="async"
  {...rest}
/>

<style>
  img {
    display: block;
    max-width: none;
    pointer-events: none;
    user-select: none;
    -webkit-user-select: none;
  }
</style>
