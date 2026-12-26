<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  import { layout } from '../../../layout/layout.svelte';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import RopeEnd from '../../../ropes/RopeEnd.svelte';
  import Ailment from '../powers/Ailment.svelte';
  import type { RivalSide } from './side';

  const FEW = 6;

  interface Props {
    sides: RivalSide[];
    label: string;
    valueOf: (side: RivalSide) => string;
    arsenal?: Arsenal | null;
    chosen?: number;
    onpick?: (side: RivalSide) => void;
  }

  let { sides, label, valueOf, arsenal = null, chosen, onpick }: Props = $props();

  const isRoomy = $derived(layout.name === 'wide' && sides.length <= FEW);
  const isPaired = $derived(layout.isStacked && sides.length > 3);
</script>

<ul class={{ roomy: isRoomy, paired: isPaired }} aria-label={label}>
  {#each sides as side (side.id)}
    <li
      class={{ away: side.isAway }}
      data-players={side.players.join(' ')}
      animate:flip={{ duration: 420, easing: cubicOut }}
    >
      <svelte:element
        this={onpick ? 'button' : 'div'}
        class="row"
        role={onpick ? undefined : 'presentation'}
        aria-pressed={chosen === undefined ? undefined : side.id === chosen}
        disabled={onpick && side.isMine && chosen === undefined}
        onclick={onpick && (() => onpick(side))}
      >
        <span class="name">{side.name}</span>
        <span class="value">
          <Ailment {arsenal} players={side.players}>{side.note || valueOf(side)}</Ailment>
        </span>
        <RopeEnd
          color={side.color}
          width={isRoomy ? 20 : 11}
          height={isRoomy ? 62 : layout.isPhone ? 20 : 26}
        />
      </svelte:element>
    </li>
  {/each}
</ul>

<style>
  ul {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    height: 100%;
    margin: 0;
    padding: 0;
    overflow-y: auto;
    list-style: none;
    scrollbar-width: none;
  }

  li {
    min-width: 0;
    transition: opacity 0.4s ease;
  }

  .away {
    opacity: 0.55;
  }

  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    column-gap: calc(12 * var(--u));
    align-items: center;
    width: 100%;
    text-align: right;
    line-height: 1.25;
  }

  [aria-pressed='true'] .name {
    text-decoration: underline;
    text-decoration-thickness: max(1.5px, calc(2 * var(--u)));
    text-underline-offset: 0.28em;
  }

  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(13px, calc(20 * var(--u)));
  }

  .value {
    font-size: max(13px, calc(20 * var(--u)));
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--soft);
  }

  .roomy .row {
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: calc(18 * var(--u));

    & > :global(:last-child) {
      grid-row: 1 / 3;
      grid-column: 2;
    }

    & .name {
      align-self: end;
      font-size: calc(28 * var(--u));
    }

    & .value {
      align-self: start;
      grid-row: 2;
      font-size: max(13px, calc(21 * var(--u)));
    }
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
      justify-content: center;
      gap: calc(8 * var(--u));
      width: calc(178 * var(--u));
      height: auto;
      max-height: 100%;
    }

    .paired {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: calc(6 * var(--u)) calc(14 * var(--u));
      width: calc(224 * var(--u));
    }

    .paired .row {
      column-gap: calc(5 * var(--u));
    }

    .row {
      column-gap: calc(9 * var(--u));
    }

    .name,
    .value {
      font-size: max(13px, calc(16.5 * var(--u)));
    }

    .paired .name,
    .paired .value {
      font-size: max(12.5px, calc(15 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    ul {
      justify-content: start;
      width: calc(162 * var(--u));
      height: auto;
      max-height: calc(78 * var(--u));
      margin-top: calc(2 * var(--u));
    }

    .row {
      grid-template-columns: auto minmax(0, 1fr) auto;
      column-gap: calc(7 * var(--u));
      text-align: left;

      & > :global(:last-child) {
        order: -1;
        height: calc(15 * var(--u)) !important;
      }
    }

    .name,
    .value {
      font-size: max(12px, calc(14.5 * var(--u)));
    }
  }
</style>
