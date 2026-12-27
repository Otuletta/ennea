<script lang="ts">
  import type { Snippet } from 'svelte';

  import { tintOf } from '../room/colors';
  import Figures from './Figures.svelte';
  import type { Figure } from './lineup';

  interface Props {
    glyph: string;
    color: number;
    look?: Figure['look'];
    lies?: Figure['lies'];
    name: string;
    detail?: string;
    share?: number;
    strong?: boolean;
    children?: Snippet;
  }

  let { glyph, color, look, lies, name, detail, share, strong = false, children }: Props = $props();
</script>

<div class={['person', { strong }]} style:--color={tintOf(color)}>
  <span class="glyph">
    <Figures still figures={[{ glyph, look, lies, color: tintOf(color) }]} />
  </span>
  <span class="who">
    <b>{name}</b>
    {#if detail}<small>{detail}</small>{/if}
  </span>
  {#if children}<span class="aside">{@render children()}</span>{/if}
  {#if share !== undefined}<i><i style:width="{share * 100}%"></i></i>{/if}
</div>

<style>
  .person {
    --figure-height: calc(46 * var(--u));

    position: relative;
    display: flex;
    align-items: center;
    gap: calc(18 * var(--u));
    width: 100%;
    height: max(56px, var(--row, calc(84 * var(--u))));
    font-size: max(16px, calc(24 * var(--u)));
    line-height: 1.2;
    text-align: left;
  }

  .glyph {
    display: grid;
    flex: none;
    place-items: center;
    width: calc(var(--figure-height) * 1.05);
  }

  .glyph > :global(svg) {
    width: 100%;
    height: var(--figure-height);
  }

  .who {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }

  b,
  small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  b {
    font-weight: 500;
  }

  .strong b {
    font-weight: 700;
  }

  small {
    margin-top: calc(2 * var(--u));
    color: var(--soft);
    font-size: max(13px, 0.75em);
  }

  .aside {
    display: flex;
    flex: none;
    align-items: center;
    gap: calc(10 * var(--u));
    color: var(--soft);
    font-variant-numeric: tabular-nums;
  }

  .person > i {
    position: absolute;
    right: 0;
    bottom: calc(6 * var(--u));
    left: calc(var(--figure-height) * 1.05 + 18 * var(--u));
    height: calc(5 * var(--u));
    overflow: hidden;
    border-radius: 9px;
    background: var(--rule);
  }

  i > i {
    display: block;
    height: 100%;
    border-radius: 9px;
    background: var(--color);
    transition: width 0.6s var(--glide);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .person {
    --figure-height: calc(38 * var(--u));

    gap: calc(14 * var(--u));
    height: max(56px, var(--row, calc(66 * var(--u))));
    font-size: max(16px, calc(19 * var(--u)));

    & > i {
      left: calc(var(--figure-height) * 1.05 + 14 * var(--u));
    }
  }

  :global([data-layout~='turned']) .person {
    --figure-height: calc(30 * var(--u));

    height: max(46px, calc(48 * var(--u)));
    font-size: max(15px, calc(17 * var(--u)));
  }
</style>
