<script lang="ts" module>
  export interface RankingRow {
    id: number;
    name: string;
    tint: string;
    score: string;
    share: number;
    note: string;
  }
</script>

<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  import { text } from '../../text/es';

  interface Props {
    rows: RankingRow[];
    watched?: number;
    onpick?: (id: number) => void;
  }

  let { rows, watched, onpick }: Props = $props();

  const isLong = $derived(rows.length > 4);
</script>

<ol class={{ long: isLong }} aria-label={text.standings}>
  {#each rows as { id, name, tint, score, share, note } (id)}
    <li
      class={{ watched: id === watched, away: note !== '' }}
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
        <span class="score">{score}</span>
        {#if note}<small>{note}</small>{/if}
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

  button.row:hover {
    opacity: 0.8;
  }

  .watched .row::before,
  .watched .row::after {
    height: calc(8 * var(--u));
    border-radius: calc(4 * var(--u));
  }

  .away {
    opacity: 0.5;
  }

  @media (max-aspect-ratio: 11/10) {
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
      column-gap: calc(28 * var(--u));
    }
  }
</style>
