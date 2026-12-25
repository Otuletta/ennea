<script lang="ts">
  import type { Player } from '@sudoku/model';

  import Icon from '../../components/Icon.svelte';
  import { dissolve, land } from '../../components/transitions';
  import { TRAITS } from '../../room/modes';
  import type { Room } from '../../room/room.svelte';
  import { text } from '../../text/es';

  let { room, oninvite }: { room: Room; oninvite?: () => void } = $props();

  const side = $derived(
    Math.max(2, Math.ceil(Math.sqrt(Math.min(room.players.length + 1, room.seats)))),
  );
  const vacant = $derived(
    Array.from(
      { length: Math.min(side * side, room.seats) - room.players.length },
      (_, index) => index,
    ),
  );
  const canPair = $derived(
    room.access === 'invited' && TRAITS[room.settings.mode].hasRivals && room.players.length > 2,
  );
  const isPaired = $derived(room.teams.mates.length > 0);

  function tintOf(player: Player): string | undefined {
    const { teams, settings } = room;
    return TRAITS[settings.mode].hasRivals
      ? teams.of(player.team)?.tint
      : teams.tintOfPlayer(player.id);
  }

  function offerFor(player: Player): (() => void) | null {
    if (!canPair) return null;
    if (player === room.me) {
      return isPaired && room.freeTeam !== undefined ? () => room.goAlone() : null;
    }
    return player.team === room.me?.team ? null : () => room.joinTeam(player.team);
  }

  function statusOf(player: Player): string {
    if (player.presence === 'offline') return text.offline;
    if (player === room.host) return text.hosting;
    return player.ready ? text.isReady : '';
  }
</script>

<ul class={['seats', { pair: room.seats === 2 }]} style:--side={side} aria-label={text.players}>
  {#each room.players as player (player.id)}
    {const offer = $derived(offerFor(player))}
    <li
      class={{
        lit: player.ready || player === room.host,
        offline: player.presence === 'offline',
      }}
      style:--tint={tintOf(player)}
      in:land|global
      out:dissolve
    >
      <svelte:element
        this={offer ? 'button' : 'div'}
        class="seat"
        role={offer ? undefined : 'presentation'}
        onclick={offer}
      >
        <span class="initial" aria-hidden="true">{[...player.name][0]!.toUpperCase()}</span>
        <span class="name">{player.name}</span>
        <span class="status">{statusOf(player)}</span>
        {#if offer}
          <span class="offer">
            {player === room.me ? text.goAlone : text.joinTeam(player.name)}
          </span>
        {/if}
      </svelte:element>
    </li>
  {/each}
  {#each vacant as seat (seat)}
    {#if seat === 0 && oninvite}
      <li>
        <button class="invite" aria-label={text.inviteFriends} onclick={oninvite}>
          <i><Icon name="plus" size={40} /></i>
          {text.invite}
        </button>
      </li>
    {:else}
      <li class="vacant" aria-hidden="true">
        <span class={['dot', { next: seat === 0 }]}></span>
      </li>
    {/if}
  {/each}
</ul>

<style>
  .seats {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template: repeat(var(--side), 1fr) / repeat(var(--side), 1fr);
    margin: 0;
    padding: calc(12 * var(--u));
    list-style: none;
  }

  .pair {
    grid-template-rows: 1fr;
  }

  li {
    position: relative;
    display: grid;
    min-width: 0;
  }

  .vacant {
    place-items: center;
  }

  .invite {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(12 * var(--u));
    border-radius: calc(32 * var(--u));
    font-size: max(13px, calc((14 + 20 / var(--side)) * var(--u)));
    font-weight: 600;
  }

  i {
    display: grid;
    place-items: center;
    width: calc(160 / var(--side) * var(--u));
    height: calc(160 / var(--side) * var(--u));
    border-radius: 50%;
    background: var(--key-ground);
    transition: scale 0.35s var(--bounce);
  }

  .dot {
    width: calc(12 * var(--u));
    height: calc(12 * var(--u));
    border-radius: 50%;
    background: var(--ink);
    opacity: 0.12;
  }

  .next {
    animation: beckon 1.8s ease-in-out infinite alternate;
  }

  @keyframes beckon {
    to {
      opacity: 0.6;
      transform: scale(1.5);
    }
  }

  .seat {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 0;
    border-radius: calc(32 * var(--u));
    color: var(--tint);
    transition: color 0.35s ease;
  }

  .seat::before {
    content: '';
    position: absolute;
    inset: calc(8 * var(--u));
    z-index: -1;
    border-radius: inherit;
    background: var(--tint);
    box-shadow: 0 calc(8 * var(--u)) calc(44 * var(--u)) calc(-6 * var(--u)) var(--tint);
    opacity: 0;
    scale: 0.55;
    transition:
      opacity 0.3s ease,
      scale 0.5s var(--bounce);
  }

  .lit .seat {
    color: var(--lens-ink);
  }

  .lit .seat::before {
    opacity: 1;
    scale: 1;
  }

  .offline {
    opacity: 0.45;
  }

  .initial {
    font-size: calc(300 / var(--side) * var(--u));
    font-weight: 250;
    line-height: 1;
    letter-spacing: -0.03em;
  }

  .name {
    max-width: 82%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-top: calc(10 * var(--u));
    font-size: max(13px, calc((14 + 20 / var(--side)) * var(--u)));
    font-weight: 600;
    line-height: 1.3;
  }

  .status,
  .offer {
    min-height: 1.4em;
    font-size: max(12px, calc((11 + 11 / var(--side)) * var(--u)));
    line-height: 1.4;
  }

  .offer {
    position: absolute;
    bottom: calc(18 * var(--u));
    max-width: 90%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  button.seat:focus-visible {
    .offer {
      opacity: 1;
    }

    .status {
      opacity: 0;
    }
  }

  @media (hover: hover) {
    .invite:hover i {
      scale: 1.08;
    }

    button.seat:hover {
      .offer {
        opacity: 1;
      }

      .status {
        opacity: 0;
      }
    }
  }

  @media (hover: none) {
    button.seat {
      .offer {
        opacity: 1;
      }

      .status {
        opacity: 0;
      }
    }
  }
</style>
