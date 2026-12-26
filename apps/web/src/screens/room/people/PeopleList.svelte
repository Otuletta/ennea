<script lang="ts">
  import type { Player } from '@sudoku/model';

  import Icon from '../../../components/Icon.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text/es';

  let { room }: { room: Room } = $props();

  function statusOf(player: Player): string {
    if (player.presence === 'gone') return text.gaveUp;
    if (player.presence === 'offline') return text.offline;
    return player === room.host ? text.hosting : '';
  }
</script>

{#snippet about(player: Player)}
  <span class="initial" aria-hidden="true">{[...player.name][0]!.toUpperCase()}</span>
  <span class="name">{player === room.me ? text.you : player.name}</span>
  <small>{statusOf(player)}</small>
{/snippet}

<ul aria-label={text.players}>
  {#each room.players as player (player.id)}
    <li class={{ away: player.presence !== 'online' }} style:--tint={room.tintOf(player)}>
      {#if player === room.me}
        <div class="row">{@render about(player)}</div>
      {:else}
        <button class="row" onclick={() => room.people.look(player.id)}>
          {@render about(player)}
          <i><Icon name="chevron" size={22} /></i>
        </button>
      {/if}
    </li>
  {/each}
</ul>

<style>
  ul {
    max-height: min(calc(560 * var(--u)), 66dvh);
    margin: 0;
    padding: 0;
    overflow: hidden auto;
    overscroll-behavior: contain;
    list-style: none;
    scrollbar-width: thin;
    scrollbar-color: var(--rule) transparent;
  }

  .row {
    display: flex;
    align-items: center;
    gap: calc(14 * var(--u));
    width: 100%;
    height: max(46px, calc(56 * var(--u)));
    padding: 0 calc(14 * var(--u));
    border-radius: calc(22 * var(--u));
    text-align: left;
    transition: background 0.2s ease;
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip);
    }
  }

  .initial {
    display: grid;
    flex: none;
    place-items: center;
    width: max(30px, calc(36 * var(--u)));
    height: max(30px, calc(36 * var(--u)));
    border-radius: 50%;
    background: var(--tint);
    color: var(--lens-ink);
    font-size: max(14px, calc(17 * var(--u)));
    font-weight: 600;
  }

  .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(15px, calc(20 * var(--u)));
    font-weight: 500;
  }

  small {
    font-size: max(13px, calc(16 * var(--u)));
    color: var(--soft);
  }

  i {
    color: var(--soft);
    rotate: -90deg;
  }

  .away :is(.initial, .name) {
    opacity: 0.45;
  }

  :global([data-layout~='phone']) {
    ul {
      max-height: calc(100dvh - 150 * var(--u));
      padding: 0 calc(8 * var(--u));
    }

    .row {
      height: max(46px, calc(62 * var(--u)));
    }

    .name {
      font-size: max(16px, calc(23 * var(--u)));
    }

    small {
      font-size: max(13px, calc(18 * var(--u)));
    }
  }
</style>
