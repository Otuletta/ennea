<script lang="ts">
  const INKS = ['blue', 'navy', 'sand'];
</script>

<svg aria-hidden="true" width="0" height="0">
  <defs>
    {#each INKS as ink (ink)}
      <linearGradient id="figure-{ink}" x1="0" x2="0" y1="0.25" y2="0.85">
        <stop offset="0" stop-color="var(--{ink}-0)" />
        <stop offset="1" stop-color="var(--{ink}-1)" />
      </linearGradient>
    {/each}
    <radialGradient id="figure-shade">
      <stop offset="0" stop-color="var(--stand)" stop-opacity="0.9" />
      <stop offset="0.4" stop-color="var(--stand)" stop-opacity="0.55" />
      <stop offset="0.75" stop-color="var(--stand)" stop-opacity="0.14" />
      <stop offset="1" stop-color="var(--stand)" stop-opacity="0" />
    </radialGradient>
  </defs>
</svg>

<style>
  svg {
    position: absolute;
  }
</style>
