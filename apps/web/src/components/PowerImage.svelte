<script lang="ts">
  import type { IconName } from './icons';
  import { powerImage } from './power-images';

  let { name }: { name: IconName | 'golden' } = $props();
</script>

<img src={powerImage(name)} alt="" draggable="false" decoding="async" />

<style>
  img {
    display: block;
    width: var(--power, calc(92 * var(--u)));
    aspect-ratio: 1;
    object-fit: contain;
    user-select: none;
    -webkit-user-drag: none;
  }
</style>
