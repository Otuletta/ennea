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
    small?: boolean;
  }

  let { color, name, loose, detail, note, faded = false, small = false }: Props = $props();

  const sheet = $derived((color + SHEETS * 16 - 1) % SHEETS);
</script>

<div class={['rival', { faded, small }]}>
  <div class="rope"><Loosening name="rival-{sheet}" {loose} /></div>
  <div class="who">
    {#if note}<span>{note}</span>{/if}
    <b>{name}</b>
    <small>{detail}</small>
  </div>
</div>

<style>
  .rival {
    width: calc(156 * var(--u));
    text-align: right;
    line-height: 1.3;
    transition: opacity 0.4s ease;
  }

  .faded {
    opacity: 0.5;
  }

  .rope {
    width: var(--rope, calc(190 * var(--u)));
    margin-left: calc(156 * var(--u) - var(--rope, calc(190 * var(--u))));
  }

  .who {
    margin-left: calc(-52 * var(--u));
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
      width: auto;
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
      margin: 0;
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

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .small {
    display: block;
    text-align: center;

    & .rope {
      width: var(--rope);
      margin: 0 0 0 calc(-6 * var(--u));
    }

    & b {
      font-size: max(12.5px, calc(15 * var(--u)));
    }

    & small {
      position: absolute;
      top: 0;
      overflow: hidden;
      width: 1px;
      height: 1px;
      clip-path: inset(50%);
    }
  }

  :global([data-layout~='turned']) {
    .rival {
      width: auto;
      text-align: left;
    }

    .who {
      margin: 0;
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
