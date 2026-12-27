<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  import Icon from '../../../components/Icon.svelte';
  import { rise } from '../../../components/transitions';
  import { layout } from '../../../layout/layout.svelte';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { penOf, tintOf } from '../../../room/colors';
  import Ailment from '../powers/Ailment.svelte';
  import type { RivalSide } from './side';

  const FEW = 4;
  const MANY = 8;

  interface Props {
    sides: RivalSide[];
    label: string;
    arsenal?: Arsenal | null;
    nextOut?: number | null;
    chosen?: number;
    onpick?: (side: RivalSide) => void;
  }

  let { sides, label, arsenal = null, nextOut = null, chosen, onpick }: Props = $props();

  const isWide = $derived(layout.name === 'wide');
</script>

<ul
  class={{ many: sides.length > MANY, few: sides.length <= FEW, pair: sides.length === 2 }}
  style:--columns={Math.min(Math.max(sides.length, 2), 5)}
  aria-label={label}
>
  {#each sides as side (side.id)}
    <li
      class={{ mine: side.isMine, away: side.isAway }}
      data-players={side.players.join(' ')}
      style:--tint={tintOf(side.color)}
      style:--pen={penOf(side.color)}
      animate:flip={{ duration: 480, easing: cubicOut }}
    >
      <svelte:element
        this={onpick ? 'button' : 'div'}
        class="row"
        role={onpick ? undefined : 'presentation'}
        aria-pressed={chosen === undefined ? undefined : side.id === chosen}
        disabled={onpick && side.isMine && chosen === undefined}
        onclick={onpick && (() => onpick(side))}
      >
        {#if isWide}{#key side.place}<b in:rise={{ distance: 10, duration: 300 }}>
              {side.place}
            </b>{/key}{/if}
        <span class="name">{side.name}</span>
        <span class="value">
          {#if side.id === nextOut}<Icon name="falling" size={18} />{/if}
          <Ailment {arsenal} players={side.players}>{side.note || side.value}</Ailment>
        </span>
        <i><i style:width="{side.share * 100}%"></i></i>
      </svelte:element>
    </li>
  {/each}
</ul>

<style>
  ul {
    display: flex;
    flex-direction: column;
    height: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: grid;
    flex: 0 1 calc(124 * var(--u));
    min-height: 0;
    transition: opacity 0.4s ease;
  }

  .away {
    opacity: 0.5;
  }

  .row {
    position: relative;
    display: grid;
    grid-template:
      'place name value' auto 'place bar bar' auto / calc(36 * var(--u)) minmax(0, 1fr)
      auto;
    gap: calc(9 * var(--u)) calc(10 * var(--u));
    align-content: center;
    align-items: center;
    width: 100%;
    font-size: max(15px, calc(24 * var(--u)));
    line-height: 1.2;
    text-align: left;
    white-space: nowrap;
  }

  b {
    grid-area: place;
    font-family: var(--figures);
    font-size: 2em;
    font-weight: 400;
    line-height: 1;
    color: var(--pen);
    text-align: center;
  }

  .name {
    grid-area: name;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .few .name {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    white-space: normal;
  }

  .mine .name {
    font-weight: 650;
  }

  .value {
    display: flex;
    grid-area: value;
    align-items: center;
    gap: 0.25em;
    color: var(--soft);
    font-variant-numeric: tabular-nums;
  }

  .row > i {
    grid-area: bar;
    height: calc(5 * var(--u));
    min-height: 3px;
    overflow: hidden;
    border-radius: 9px;
    background: var(--rule);
  }

  i > i {
    display: block;
    height: 100%;
    border-radius: 9px;
    background: var(--tint);
    transition: width 0.5s var(--glide);
  }

  .many li {
    flex-basis: auto;
    flex-grow: 1;
  }

  .many .row {
    gap: calc(3 * var(--u)) calc(8 * var(--u));
    font-size: max(12.5px, calc(17 * var(--u)));
  }

  .many b {
    font-size: 1.5em;
  }

  button[aria-pressed='true']::before {
    content: '';
    position: absolute;
    inset: calc(14 * var(--u)) calc(-10 * var(--u));
    z-index: -1;
    border-radius: calc(20 * var(--u));
    background: var(--chip);
  }

  .many button[aria-pressed='true']::before {
    inset-block: 0;
    border-radius: calc(10 * var(--u));
  }

  @media (hover: hover) {
    button.row:enabled:hover .name {
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 0.25em;
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    ul {
      display: grid;
      grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
      gap: calc(6 * var(--u));
      padding: 0 calc(4 * var(--u));
    }

    .row,
    .many .row {
      grid-template: 'name' auto 'value' auto 'bar' auto / minmax(0, 1fr);
      gap: calc(1 * var(--u));
      font-size: max(12.5px, calc(15 * var(--u)));
      line-height: 1.25;
    }

    .row > i {
      margin-top: calc(4 * var(--u));
    }

    .value {
      overflow: hidden;
    }

    .few .name {
      -webkit-line-clamp: 1;
      line-clamp: 1;
      word-break: break-all;
    }

    button[aria-pressed='true']::before {
      inset: calc(-5 * var(--u));
      border-radius: calc(12 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .pair {
    gap: calc(18 * var(--u));

    & .row {
      grid-template: 'name value' auto 'bar bar' auto / minmax(0, 1fr) auto;
      gap: calc(2 * var(--u)) calc(8 * var(--u));
      font-size: max(14px, calc(16 * var(--u)));
    }
  }

  :global([data-layout='tall']) :is(.row, .many .row) {
    font-size: calc(18 * var(--u));
  }

  :global([data-layout~='turned']) {
    ul {
      justify-content: center;
    }

    .few .name {
      -webkit-line-clamp: 1;
      line-clamp: 1;
      word-break: break-all;
    }

    li,
    .many li {
      flex: 0 1 max(40px, calc(40 * var(--u)));
    }

    button[aria-pressed='true']::before,
    .many button[aria-pressed='true']::before {
      inset: calc(2 * var(--u)) calc(-6 * var(--u));
      border-radius: calc(10 * var(--u));
    }

    .row,
    .many .row {
      grid-template: 'name value' auto 'bar bar' auto / minmax(0, 1fr) auto;
      gap: calc(3 * var(--u)) calc(8 * var(--u));
      font-size: max(12.5px, calc(14.5 * var(--u)));
    }
  }
</style>
