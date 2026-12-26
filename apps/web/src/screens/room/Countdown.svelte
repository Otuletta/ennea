<script lang="ts">
  import { dissolve, land } from '../../components/transitions';
  import { text } from '../../text';

  let { milliseconds }: { milliseconds: number } = $props();

  const seconds = $derived(Math.max(1, Math.ceil(milliseconds / 1000)));
</script>

<div role="timer" aria-label={text.startsIn(seconds)}>
  {#key seconds}
    <span in:land={{ duration: 620 }} out:dissolve={{ duration: 320 }}>{seconds}</span>
  {/key}
</div>

<style>
  div {
    position: absolute;
    inset: calc(100% / 3);
    display: grid;
    place-items: center;
    border-radius: calc(0.3 * var(--b));
    background: var(--ground);
  }

  span {
    grid-area: 1 / 1;
    font-size: calc(2.5 * var(--b));
    line-height: 1;
    letter-spacing: -0.03em;
  }
</style>
