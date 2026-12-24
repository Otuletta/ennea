<script lang="ts">
  import { land } from '../../components/transitions';
  import type { Match } from '../../room/match.svelte';
  import type { Teams } from '../../room/teams';

  let { match, teams }: { match: Match; teams: Teams } = $props();
</script>

{#each match.blocks as { owner }, block (block)}
  {#if owner !== null}
    <div
      style:--tint={teams.of(owner)?.tint}
      style:--x={block % 3}
      style:--y={Math.floor(block / 3)}
      in:land
    ></div>
  {/if}
{/each}

<style>
  div {
    position: absolute;
    top: calc(var(--y) * 100% / 3);
    left: calc(var(--x) * 100% / 3);
    width: calc(100% / 3);
    height: calc(100% / 3);
    pointer-events: none;
  }

  div::before {
    content: '';
    position: absolute;
    inset: calc(9 * var(--u));
    border-radius: calc(26 * var(--u));
    background: color-mix(in srgb, var(--tint) 8%, transparent);
    box-shadow: inset 0 0 0 calc(2 * var(--u)) color-mix(in srgb, var(--tint) 32%, transparent);
  }
</style>
