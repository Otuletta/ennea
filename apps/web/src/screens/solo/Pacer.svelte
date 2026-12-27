<script lang="ts">
  import type { RacedGame } from '../../challenge/raced-game.svelte';
  import { challengeText, text } from '../../text';

  let { game }: { game: RacedGame } = $props();

  const total = $derived(game.rival.race.pace.length);
  const solved = $derived(game.rivalCells.length);
</script>

<section aria-label={text.rivals}>
  <b>{game.rival.name ?? challengeText.recording}</b>
  <span>{solved === total ? challengeText.hasFinished : text.progress(solved, total)}</span>
  <i><i style:width="{(solved / total) * 100}%"></i></i>
  <small>{challengeText.lead(game.lead)}</small>
</section>

<style>
  section {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: calc(8 * var(--u)) calc(12 * var(--u));
    align-content: center;
    align-items: baseline;
    height: 100%;
    font-size: max(15px, calc(24 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
    white-space: nowrap;
  }

  b {
    overflow: hidden;
    text-overflow: ellipsis;
    font-weight: 600;
  }

  span,
  small {
    color: var(--soft);
  }

  small {
    grid-column: 1 / -1;
    font-size: 0.86em;
  }

  section > i {
    grid-column: 1 / -1;
    height: calc(6 * var(--u));
    overflow: hidden;
    border-radius: 9px;
    background: var(--rule);
  }

  i > i {
    display: block;
    height: 100%;
    border-radius: 9px;
    background: var(--tint-1);
    transition: width 0.4s var(--glide);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) section {
    gap: calc(4 * var(--u)) calc(10 * var(--u));
    padding: 0 calc(4 * var(--u));
    font-size: max(13px, calc(16.5 * var(--u)));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) section {
    grid-template-columns: minmax(0, 1fr) auto auto;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) small {
    grid-row: 1;
    grid-column: 3;
    font-size: inherit;
    color: var(--ink);
  }
</style>
