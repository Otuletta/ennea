<script lang="ts">
  import Painting from '../../../components/Painting.svelte';
  import { pour } from '../../../effects/glass';
  import type { Look } from '../../../effects/look';
  import { smooth } from '../../../effects/motion';
  import type { Brush } from '../../../effects/strokes';

  const FIRE = { width: 1320, height: 176 };

  function flames(brush: Brush, { isDark }: Look, seconds: number, left: number) {
    const amount = smooth(0, 0.9, seconds) * (1 - smooth(0, 1, left));
    pour(brush, 'flames', { x: 0, y: 0, ...FIRE }, { amount, seconds, isDark, detail: 0.6 });
  }
</script>

<div>
  <Painting {...FIRE} still={2} sharpness={1.5} leaves={500} draw={flames} />
</div>

<style>
  div {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: calc(1.2 * var(--b));
    overflow: hidden;
    border-radius: calc(0.22 * var(--b));
    pointer-events: none;
  }
</style>
