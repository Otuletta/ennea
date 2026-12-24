<script lang="ts">
  import { scale } from 'svelte/transition';

  import { columnOf, rowOf } from '../../play/cells';
  import type { Match } from '../../room/match.svelte';
  import type { Teams } from '../../room/teams';

  let { match, teams }: { match: Match; teams: Teams } = $props();

  const lenses = $derived(
    teams.mates.flatMap(({ id, name, presence }) => {
      const cell = match.aims.get(id);
      return cell === undefined || presence !== 'online' ? [] : [{ id, name, cell }];
    }),
  );
</script>

{#each lenses as { id, name, cell } (id)}
  <div
    class={['lens', { low: rowOf(cell) === 0 }]}
    aria-hidden="true"
    style:--tint={teams.tintOfPlayer(id)}
    style:translate="{columnOf(cell) * 100}% {rowOf(cell) * 100}%"
    transition:scale={{ duration: 300, start: 0.4 }}
  >
    <span>{name}</span>
  </div>
{/each}

<style>
  .lens {
    position: absolute;
    top: 0;
    left: 0;
    width: calc(100% / 9);
    height: calc(100% / 9);
    transition: translate 0.36s var(--glide);
  }

  .lens::before {
    content: '';
    position: absolute;
    inset: calc(6 * var(--u));
    border: calc(2.5 * var(--u)) solid var(--tint);
    border-radius: calc(20 * var(--u));
    box-shadow: 0 0 calc(18 * var(--u)) color-mix(in srgb, var(--tint) 45%, transparent);
  }

  span {
    position: absolute;
    bottom: calc(100% - 13 * var(--u));
    left: 50%;
    translate: -50%;
    max-width: calc(110 * var(--u));
    padding: 0 calc(9 * var(--u));
    overflow: hidden;
    text-overflow: ellipsis;
    border-radius: calc(12 * var(--u));
    background: var(--tint);
    color: var(--lens-ink);
    font-size: max(10px, calc(14 * var(--u)));
    font-weight: 650;
    line-height: 1.5;
    white-space: nowrap;
  }

  .low span {
    top: calc(100% - 13 * var(--u));
    bottom: auto;
  }
</style>
