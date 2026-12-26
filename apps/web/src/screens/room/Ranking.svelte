<script lang="ts" module>
  import type { PlayerId } from '@sudoku/model';

  export interface RankingRow {
    id: number;
    name: string;
    tint: string;
    score: string;
    share: number;
    detail: string;
    note: string;
    players?: PlayerId[];
  }
</script>

<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  import type { Arsenal } from '../../room/arsenal.svelte';
  import { text } from '../../text/es';
  import Ailment from './powers/Ailment.svelte';

  interface Props {
    rows: RankingRow[];
    watched?: number;
    arsenal?: Arsenal | null;
    onpick?: (id: number) => void;
  }

  let { rows, watched, arsenal = null, onpick }: Props = $props();

  const COLUMNS = 4;
  const LARGE_GROUP = 8;

  const isLong = $derived(rows.length > COLUMNS);
  const isThrong = $derived(rows.length > LARGE_GROUP);
</script>

<ol
  class={{ long: isLong, throng: isThrong }}
  style:--columns={Math.min(rows.length, COLUMNS)}
  aria-label={text.standings}
>
  {#each rows as { id, name, tint, score, share, detail, note, players } (id)}
    <li
      class={{ watched: id === watched, away: note !== '' }}
      data-players={players?.join(' ')}
      animate:flip={{ duration: 420, easing: cubicOut }}
      style:--tint={tint}
      style:--share={share}
    >
      <svelte:element
        this={onpick ? 'button' : 'div'}
        class="row"
        role={onpick ? undefined : 'presentation'}
        aria-pressed={onpick ? id === watched : undefined}
        onclick={() => onpick?.(id)}
      >
        <span class="name">{name}</span>
        <span class="score">
          <Ailment {arsenal} players={players ?? []}>{score}</Ailment>
        </span>
        {#if note || detail}<small>{note || detail}</small>{/if}
      </svelte:element>
    </li>
  {/each}
</ol>

<style>
  ol {
    display: flex;
    flex-direction: column;
    gap: calc(16 * var(--u));
    width: 100%;
    max-width: calc(250 * var(--u));
    margin: auto 0;
    padding: 0;
    list-style: none;
    line-height: 1.3;
  }

  .row {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    column-gap: calc(14 * var(--u));
    width: 100%;
    padding-bottom: calc(8 * var(--u));
    color: var(--tint);
    text-align: left;
  }

  .row::before,
  .row::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: calc(4 * var(--u));
    border-radius: calc(2 * var(--u));
    background: var(--ink);
    opacity: 0.1;
  }

  .row::after {
    background: var(--tint);
    opacity: 1;
    transform: scaleX(var(--share));
    transform-origin: left;
    transition: transform 0.6s var(--glide);
  }

  .name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(14px, calc(21 * var(--u)));
    font-weight: 600;
  }

  .score {
    font-size: max(14px, calc(21 * var(--u)));
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }

  small {
    width: 100%;
    font-size: max(12px, calc(15 * var(--u)));
    color: var(--soft);
  }

  button.row {
    transition: opacity 0.2s ease;
  }

  @media (hover: hover) {
    button.row:hover {
      opacity: 0.8;
    }
  }

  .watched .row::before,
  .watched .row::after {
    height: calc(8 * var(--u));
    border-radius: calc(4 * var(--u));
  }

  .away {
    opacity: 0.5;
  }

  .throng {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: calc(18 * var(--u));

    :is(.name, .score) {
      font-size: max(13px, calc(18 * var(--u)));
    }

    small {
      display: none;
    }
  }

  :global([data-layout='tall']) {
    ol {
      flex: 1;
      max-width: none;
      max-height: calc(150 * var(--u));
      margin: 0;
      gap: calc(8 * var(--u));
      overflow-y: auto;
    }

    .long {
      display: grid;
      grid-template-rows: repeat(4, auto);
      grid-auto-columns: minmax(0, 1fr);
      grid-auto-flow: column;
      gap: calc(5 * var(--u)) calc(28 * var(--u));
      line-height: 1.2;
    }

    .throng {
      grid-template: repeat(4, auto) / none;
      grid-auto-columns: 37%;
      overflow: auto hidden;
      overscroll-behavior: contain;
      scrollbar-width: none;
    }

    small {
      display: none;
    }
  }

  :global([data-layout~='phone']) {
    ol {
      display: grid;
      grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
      gap: calc(8 * var(--u)) calc(18 * var(--u));
      width: auto;
      max-width: none;
      margin: 0 calc(8 * var(--u));
    }

    ol:has(button) {
      row-gap: max(calc(8 * var(--u)), calc(42px - 30 * var(--u)));
    }

    .row {
      flex-wrap: nowrap;
      column-gap: calc(6 * var(--u));
      padding-bottom: calc(9 * var(--u));
    }

    .name,
    .score {
      font-size: max(13px, calc(19 * var(--u)));
    }

    .score {
      word-spacing: -0.16em;
    }

    .long :is(.name, .score) {
      font-size: max(12px, calc(17 * var(--u)));
      line-height: 1.2;
    }

    .throng {
      grid-template: repeat(2, auto) / none;
      grid-auto-columns: 23%;
      grid-auto-flow: column;
      margin-block: min(-12px, calc(-12 * var(--u)));
      padding-block: max(12px, calc(12 * var(--u)));
      overflow: auto hidden;
      overscroll-behavior: contain;
      scrollbar-width: none;
    }

    small {
      display: none;
    }

    button .name::before {
      content: '';
      position: absolute;
      inset: calc(50% - 21px) 0;
    }
  }

  :global([data-layout~='turned']) {
    ol {
      grid-template-columns: minmax(0, 1fr);
    }

    .long {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .throng {
      grid-template: repeat(4, auto) / none;
      grid-auto-columns: 44%;
    }
  }

  @media (max-height: 320px) and (min-width: 800px) {
    :global([data-layout~='turned']) .long {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      column-gap: calc(12 * var(--u));
    }

    :global([data-layout~='turned']) .throng {
      grid-template: repeat(2, auto) / none;
      grid-auto-columns: 23%;
    }
  }
</style>
