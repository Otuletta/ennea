<script lang="ts">
  import { scale } from 'svelte/transition';

  import { columnOf, rowOf, shiftOf } from '../../play/cells';
  import type { Match } from '../../room/match.svelte';
  import type { Teams } from '../../room/teams';
  import { penOf } from '../../room/colors';

  let { match, teams }: { match: Match; teams: Teams } = $props();

  const lenses = $derived(
    teams.mates.flatMap(({ id, presence }) => {
      const cell = match.aims.get(id);
      return cell === undefined || presence !== 'online' ? [] : [{ id, cell }];
    }),
  );
</script>

{#each lenses as { id, cell } (id)}
  <div
    class="lens"
    aria-hidden="true"
    style:--pen={penOf(teams.colorOfPlayer(id))}
    style:translate="calc({columnOf(cell) * 100}% + {shiftOf(columnOf(cell))}%) calc({rowOf(cell) *
      100}% + {shiftOf(rowOf(cell))}%)"
    transition:scale={{ duration: 300, start: 0.6 }}
  ></div>
{/each}

<style>
  .lens {
    position: absolute;
    top: 0;
    left: 0;
    width: calc(100% / 9);
    height: calc(100% / 9);
    transition: translate 0.24s var(--glide);
  }

  .lens::before {
    content: '';
    position: absolute;
    inset: 1.5%;
    border-radius: calc(0.16 * var(--b));
    box-shadow: inset 0 0 0 max(1.5px, calc(0.045 * var(--b))) var(--pen);
  }
</style>
