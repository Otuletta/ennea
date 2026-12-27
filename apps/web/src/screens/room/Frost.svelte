<script lang="ts">
  import { fade } from 'svelte/transition';

  import Painting from '../../components/Painting.svelte';
  import { land } from '../../components/transitions';
  import type { Look } from '../../effects/look';
  import { easeOut } from '../../effects/motion';
  import { prepare } from '../../effects/pictures';
  import { CELL, type Brush } from '../../effects/strokes';
  import { frost } from '../../effects/things';
  import type { Match } from '../../room/match.svelte';
  import { text } from '../../text';

  const SIDE = CELL * 3;
  const GROWTH = 1.3;
  const GROWN = 1.12;

  let { match }: { match: Match } = $props();

  const seconds = $derived(Math.ceil(match.frozenFor / 1000));

  $effect(() => {
    void prepare(['freeze']);
  });

  function ice(brush: Brush, look: Look, now: number, left: number) {
    const amount = easeOut(now / GROWTH) * GROWN * (1 - left);
    const box = { x: 0, y: 0, width: SIDE, height: SIDE };
    if (frost(brush, look, box, amount, now)) return;
    brush.fillStyle = look.isDark ? 'rgb(64 89 117 / 0.7)' : 'rgb(204 223 241 / 0.8)';
    brush.globalAlpha = Math.min(1, amount);
    brush.fillRect(0, 0, SIDE, SIDE);
  }
</script>

{#if seconds > 0}
  <div class="frost">
    <Painting width={SIDE} lasts={GROWTH} still={GROWTH} sharpness={1.5} leaves={900} draw={ice} />
    <div
      class="count"
      role="status"
      aria-label="{text.frozen} {text.seconds(seconds)}"
      out:fade={{ duration: 300 }}
    >
      <strong>
        {#key seconds}<span in:land={{ duration: 420 }}>{seconds}</span>{/key}
      </strong>
      {text.frozen}
    </div>
  </div>
{/if}

<style>
  .frost {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: calc(0.22 * var(--b));
    pointer-events: none;
  }

  .frost > :global(canvas) {
    position: absolute;
    inset: 0;
  }

  .count {
    position: relative;
    display: grid;
    align-content: center;
    justify-items: center;
    width: calc(3.4 * var(--b));
    height: calc(3.4 * var(--b));
    background: radial-gradient(closest-side, var(--ice) 45%, transparent);
    font-size: max(14px, calc(0.38 * var(--b)));
    font-weight: 600;
    line-height: 1.1;
  }

  strong {
    font-family: var(--figures);
    font-size: calc(1.8 * var(--b));
    font-weight: 400;
    line-height: 1;
  }

  span {
    display: block;
  }
</style>
