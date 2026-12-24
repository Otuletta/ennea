<script lang="ts">
  import type { Match } from '../../room/match.svelte';
  import type { Teams } from '../../room/teams';
  import { text } from '../../text/es';

  let { match, teams }: { match: Match; teams: Teams } = $props();

  const tiles = $derived(
    match.blocks.map(({ owner, leader }) => ({
      isTaken: owner !== null,
      tint: teams.of(owner ?? leader ?? -1)?.tint ?? null,
    })),
  );
</script>

<div class="map" role="img" aria-label={text.blockMap}>
  {#each tiles as { isTaken, tint }, block (block)}
    <span class={{ taken: isTaken, led: tint !== null }} style:--tint={tint}></span>
  {/each}
</div>

<style>
  .map {
    display: grid;
    flex: none;
    grid-template: repeat(3, 1fr) / repeat(3, 1fr);
    gap: calc(8 * var(--u));
    width: calc(168 * var(--u));
    aspect-ratio: 1;
    margin: calc(78 * var(--u)) 0 calc(24 * var(--u));
  }

  span {
    border-radius: calc(16 * var(--u));
    background: color-mix(in srgb, var(--ink) 8%, transparent);
    transition:
      background 0.4s ease,
      scale 0.5s var(--bounce);
    scale: 0.86;
  }

  .led {
    background: color-mix(in srgb, var(--tint) 26%, transparent);
  }

  .taken {
    background: var(--tint);
    scale: 1;
  }

  :global([data-layout='tall']) {
    .map {
      width: calc(132 * var(--u));
      gap: calc(6 * var(--u));
      margin: 0;
    }
  }

  :global([data-layout~='phone']) {
    .map {
      width: calc(62 * var(--u));
      gap: calc(4 * var(--u));
      margin: 0;
    }

    span {
      border-radius: calc(6 * var(--u));
    }
  }
</style>
