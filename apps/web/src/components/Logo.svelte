<script lang="ts">
  const STEPS = [0, 1, 2];
</script>

<svg aria-hidden="true" viewBox="-31 -46 277 277">
  {#each STEPS as row (row)}
    {#each STEPS as column (column)}
      <circle
        class={{ accent: column - row === 2 }}
        cx={column * 100}
        cy={row * 100}
        r={31 + (column - row) * 7.5}
      />
    {/each}
  {/each}
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    fill: var(--mark);
  }

  .accent {
    fill: var(--mark-accent);
  }
</style>
