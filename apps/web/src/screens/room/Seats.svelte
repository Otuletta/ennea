<script lang="ts">
  import type { Player } from '@sudoku/model';
  import { flip } from 'svelte/animate';
  import { fade } from 'svelte/transition';

  import { layout } from '../../layout/layout.svelte';
  import { tintOf } from '../../room/colors';
  import type { Room } from '../../room/room.svelte';
  import { text } from '../../text';
  import SeatFigure from './SeatFigure.svelte';

  const FEW = 6;

  interface Props {
    room: Room;
    isNarrow: boolean;
    oninvite: () => void;
  }

  let { room, isNarrow, oninvite }: Props = $props();

  const seats = $derived(text.seatsTaken(room.players.length, room.seats));
  const isFull = $derived(room.players.length >= room.seats);
  const shown = $derived(room.players.length + (isFull ? 0 : 1));
  const isMany = $derived(shown > FEW);
  const columns = $derived.by(() => {
    if (isNarrow) return isMany ? Math.ceil(Math.sqrt(shown)) : Math.min(3, shown);
    if (layout.name === 'wide') return isMany ? Math.ceil(shown / 2) : shown;
    if (layout.isTurned) return isMany ? Math.ceil(shown / (shown > 12 ? 3 : 2)) : 3;
    return isMany ? 4 : 3;
  });

  function statusOf(player: Player): string {
    if (player.presence === 'offline') return text.offline;
    if (player === room.me && room.canGoAlone) return text.goAlone;
    if (player === room.host) return text.hosting;
    return player.ready ? text.isReady : text.isPending;
  }

  function actionFor(player: Player): (() => void) | undefined {
    if (player !== room.me) return () => room.openPerson(player.id);
    return room.canGoAlone ? () => room.goAlone() : undefined;
  }
</script>

<ul
  class={{ many: isMany }}
  style:--columns={columns}
  style:--rows={Math.ceil(shown / columns)}
  aria-label={text.players}
>
  {#each room.players as player, index (player.id)}
    {const act = $derived(actionFor(player))}
    {const status = $derived(statusOf(player))}
    {const name = $derived(player === room.me ? text.you : player.name)}
    <li
      class={{ away: player.presence === 'offline' }}
      style:--color="color-mix(in srgb, {tintOf(room.colorOf(player))} 86%, var(--deep))"
      animate:flip={{ duration: 420 }}
      transition:fade={{ duration: 260 }}
    >
      <svelte:element
        this={act ? 'button' : 'div'}
        class="who"
        role={act ? undefined : 'presentation'}
        aria-label={act ? `${name}, ${status}` : undefined}
        onclick={act}
      >
        <span class="figure">
          <SeatFigure number={index + 1} isLying={!player.ready && player !== room.host} />
        </span>
        <b>{name}</b>
        <small>{status}</small>
      </svelte:element>
    </li>
  {/each}
  {#if !isFull}
    <li role="none">
      <button class="who" aria-label="{text.invite}, {seats}" onclick={oninvite}>
        <span class="figure"><SeatFigure number={room.players.length + 1} isFree /></span>
        <b>{text.invite}</b>
        <small>{seats}</small>
      </button>
    </li>
  {/if}
</ul>

<style>
  ul {
    --lines: calc(74 * var(--u));

    display: grid;
    grid-template-columns: repeat(var(--columns), minmax(0, calc(220 * var(--u))));
    place-content: center;
    row-gap: calc(40 * var(--u));
    height: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
    container-type: size;
  }

  li {
    min-width: 0;
    transition: opacity 0.4s ease;
  }

  .away {
    opacity: 0.5;
  }

  .who {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    border-radius: calc(24 * var(--u));
    line-height: 1.25;
    text-align: center;
  }

  .figure {
    width: 100%;
    height: min(
      calc(200 * var(--u)),
      calc((100cqh - (var(--rows) - 1) * 40 * var(--u)) / var(--rows) - var(--lines))
    );
    transition: translate 0.3s var(--settle);
  }

  b,
  small {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  b {
    margin-top: calc(12 * var(--u));
    font-size: max(16px, calc(25 * var(--u)));
    font-weight: 600;
  }

  small {
    color: var(--soft);
    font-size: max(13px, calc(18 * var(--u)));
  }

  .many {
    --lines: calc(62 * var(--u));
  }

  .many b {
    margin-top: calc(6 * var(--u));
    font-size: max(15px, calc(21 * var(--u)));
  }

  .many small {
    font-size: max(12px, calc(16 * var(--u)));
  }

  @media (hover: hover) {
    button.who:hover .figure {
      translate: 0 calc(-4 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    ul {
      --lines: max(42px, calc(46 * var(--u)));

      grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
      align-content: space-evenly;
      gap: 0 calc(6 * var(--u));
    }

    .many {
      --lines: max(36px, calc(38 * var(--u)));
    }

    .figure {
      height: min(calc(130 * var(--u)), calc((100cqh - 8px) / var(--rows) - var(--lines)));
    }

    b {
      margin-top: calc(2 * var(--u));
      font-size: max(14px, calc(17 * var(--u)));
    }

    small {
      font-size: max(12px, calc(14 * var(--u)));
      line-height: 1.3;
    }

    .many b {
      margin: 0;
      font-size: max(13px, calc(15 * var(--u)));
    }

    .many small {
      font-size: max(12px, calc(12.5 * var(--u)));
    }
  }
</style>
