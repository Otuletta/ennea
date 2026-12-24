<script lang="ts">
  import type { Stall } from '../../engine';
  import { duration, text } from '../../text/es';

  let { stall }: { stall: Stall } = $props();
</script>

<p>
  <strong>{duration(stall.lasted)}</strong>
  <span>{text.stuck}</span>
</p>

<style>
  p {
    margin: 0;
    line-height: 1.35;
    color: var(--amber);
  }

  strong,
  span {
    display: block;
    font-weight: 600;
  }
</style>
