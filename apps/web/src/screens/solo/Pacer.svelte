<script lang="ts">
  import type { RacedGame } from '../../challenge/raced-game.svelte';
  import MiniBoard from '../../components/MiniBoard.svelte';
  import { CELLS } from '../../play/cells';
  import { challengeText } from '../../text/challenge';
  import { text } from '../../text/es';

  const TINT = 'var(--tint-0)';

  let { game }: { game: RacedGame } = $props();

  const pace = $derived(game.rival.race.pace);
  const open = $derived(new Set(pace.map(({ cell }) => cell)));
  const given = $derived(CELLS.filter((cell) => !open.has(cell)));
  const hasFinished = $derived(game.rivalCells.length === pace.length);
</script>

<section aria-label={text.rivals} style:--tint={TINT}>
  <div class="board"><MiniBoard {given} solved={game.rivalCells} tint={TINT} /></div>
  <div class="who">
    <span class="name">{game.rival.name ?? challengeText.recording}</span>
    <small>{text.progress(game.rivalCells.length, pace.length)}</small>
    <small class="lead">
      {hasFinished ? challengeText.hasFinished : challengeText.lead(game.lead)}
    </small>
  </div>
</section>

<style>
  section {
    width: calc(214 * var(--u));
    margin: auto 0;
    text-align: right;
    line-height: 1.3;
  }

  .name {
    display: block;
    margin-top: calc(10 * var(--u));
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(12px, calc(19 * var(--u)));
    font-weight: 600;
    color: var(--tint);
  }

  small {
    display: block;
    font-size: max(11px, calc(16 * var(--u)));
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--soft);
  }

  :global([data-layout='tall']) {
    section {
      display: flex;
      position: absolute;
      top: calc(14 * var(--u));
      left: 0;
      align-items: center;
      gap: calc(16 * var(--u));
      width: auto;
      margin: 0;
      text-align: left;
    }

    .board {
      flex: none;
      width: calc(92 * var(--u));
    }

    .who {
      min-width: 0;
    }

    .name {
      margin: 0;
    }
  }

  :global([data-layout~='phone']) {
    section {
      display: flex;
      align-items: center;
      gap: calc(14 * var(--u));
      width: auto;
      margin: 0 calc(15 * var(--u)) calc(12 * var(--u));
      text-align: left;
    }

    .board {
      flex: none;
      width: calc(56 * var(--u));
    }

    .who {
      display: grid;
      flex: 1;
      grid-template-columns: minmax(0, 1fr) auto;
      column-gap: calc(14 * var(--u));
      min-width: 0;
    }

    .name {
      margin: 0;
      font-size: max(13px, calc(20 * var(--u)));
      line-height: 1.2;
    }

    small {
      font-size: max(12px, calc(18 * var(--u)));
    }

    .name + small {
      text-align: right;
    }
  }

  :global([data-layout~='turned']) {
    section {
      margin: 0;
    }

    .who {
      display: block;
    }

    .name + small {
      display: none;
    }
  }
</style>
