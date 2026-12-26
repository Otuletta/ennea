<script lang="ts">
  import Loosening from '../ropes/Loosening.svelte';

  const SHEETS = 7;

  interface Props {
    color: number;
    name: string;
    loose: number;
    detail: string;
    note?: string;
    faded?: boolean;
  }

  let { color, name, loose, detail, note, faded = false }: Props = $props();

  const sheet = $derived((color + SHEETS * 16 - 1) % SHEETS);
</script>

<div class={['rival', { faded }]}>
  <div class="rope"><Loosening name="rival-{sheet}" {loose} /></div>
  <div class="who">
    {#if note}<span>{note}</span>{/if}
    <b>{name}</b>
    <small>{detail}</small>
  </div>
</div>

<style>
  .rival {
    text-align: right;
    line-height: 1.3;
    transition: opacity 0.4s ease;
  }

  .faded {
    opacity: 0.5;
  }

  .rope {
    width: calc(190 * var(--u));
    margin-left: calc(-34 * var(--u));
  }

  b {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(13px, calc(23 * var(--u)));
  }

  small,
  span {
    display: block;
    font-size: max(12px, calc(17 * var(--u)));
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .rival {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: calc(6 * var(--u));
    }

    .rope {
      order: 1;
      width: calc(92 * var(--u));
      margin: 0 calc(-12 * var(--u)) 0 0;
    }

    .who {
      min-width: 0;
    }

    b {
      font-size: max(13px, calc(16 * var(--u)));
    }

    small,
    span {
      font-size: max(12px, calc(14.5 * var(--u)));
    }

    span {
      color: var(--ink);
    }
  }

  :global([data-layout~='turned']) {
    .rival {
      text-align: left;
    }

    .rope {
      display: none;
    }

    b,
    small {
      display: inline;
      font-size: max(12px, calc(15 * var(--u)));
    }
  }
</style>
