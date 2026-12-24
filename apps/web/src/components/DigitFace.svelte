<script lang="ts">
  import Icon from './Icon.svelte';
  import { land } from './transitions';

  interface Props {
    digit: number;
    isComplete: boolean;
    tick?: number;
  }

  let { digit, isComplete, tick = 17 }: Props = $props();
</script>

<div class={['face', { complete: isComplete }]} style:--tick="calc({tick} * var(--u))">
  <b>{digit}</b>
  {#if isComplete}
    <i in:land><Icon name="check" size={tick} /></i>
  {/if}
</div>

<style>
  .face {
    display: grid;
    place-items: center;
  }

  b,
  i {
    grid-area: 1 / 1;
  }

  b {
    font-weight: inherit;
    transition:
      opacity 0.3s ease,
      transform 0.4s var(--bounce);
  }

  .complete b {
    opacity: 0.42;
    transform: translateY(calc(-0.47 * var(--tick))) scale(0.62);
  }

  i {
    height: 0;
    display: grid;
    place-items: center;
    color: var(--mine);
    translate: 0 calc(0.76 * var(--tick));
  }
</style>
