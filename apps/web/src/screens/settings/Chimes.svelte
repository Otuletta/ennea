<script lang="ts">
  import { DIGITS } from '../../play/cells';
  import { sound } from '../../sound/sound.svelte';

  const INKS = ['blue', 'navy', 'blue', 'navy', 'sand', 'blue', 'navy', 'blue', 'navy'];
  const LYING = 0.07;

  let { size }: { size: number } = $props();

  const volume = $derived(sound.isMuted ? 0 : Math.max(sound.music, sound.effects) / 100);
  const heightOf = (digit: number) => Math.max(LYING, volume * (1.06 - digit * 0.06));
</script>

<div class="chimes" style:--size={size}>
  {#each DIGITS as digit, index (digit)}
    <i style:--ink="var(--{INKS[index]}-0)" style:--foot="var(--{INKS[index]}-1)">
      <b style:translate="0 {(1 - heightOf(digit)) * 100}%" style:transition-delay="{index * 18}ms"
      ></b>
    </i>
  {/each}
</div>

<style>
  .chimes {
    position: relative;
    display: flex;
    gap: calc(var(--size) * 0.04 * var(--u));
    width: calc(var(--size) * var(--u));
    height: calc(var(--size) * var(--u));
  }

  .chimes::after {
    content: '';
    position: absolute;
    z-index: -1;
    right: -3%;
    bottom: -4.5%;
    left: -3%;
    height: 9%;
    border-radius: 50%;
    background: radial-gradient(closest-side, var(--stand), transparent);
  }

  i {
    flex: 1;
    overflow: hidden;
    border-radius: calc(var(--size) * 0.022 * var(--u));
  }

  b {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(var(--ink), var(--foot));
    transition: translate 0.45s var(--glide);
  }
</style>
