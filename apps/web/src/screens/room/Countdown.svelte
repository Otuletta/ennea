<script lang="ts">
  import { dissolve, land } from '../../components/transitions';
  import { text } from '../../text/es';

  let { milliseconds }: { milliseconds: number } = $props();

  const seconds = $derived(Math.max(1, Math.ceil(milliseconds / 1000)));
</script>

<div class="countdown" role="timer" aria-label={text.startsIn(seconds)}>
  {#key seconds}
    <span in:land={{ duration: 620 }} out:dissolve={{ duration: 320 }}>{seconds}</span>
  {/key}
</div>

<style>
  .countdown {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
  }

  span {
    grid-area: 1 / 1;
    font-size: calc(330 * var(--u));
    font-weight: 150;
    line-height: 1;
    text-shadow: var(--glow);
  }
</style>
