<script lang="ts">
  import type { Player } from '@sudoku/model';

  import Icon from '../../../components/Icon.svelte';
  import PersonRow from '../../../components/PersonRow.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text';

  let { room }: { room: Room } = $props();

  function statusOf(player: Player): string {
    if (player.presence === 'gone') return text.gaveUp;
    if (player.presence === 'offline') return text.offline;
    return player === room.host ? text.hosting : '';
  }
</script>

{#snippet about(player: Player, isYou: boolean)}
  <PersonRow
    color={room.colorOf(player)}
    name={isYou ? text.you : player.name}
    detail={statusOf(player)}
  >
    {#if !isYou}<Icon name="forward" size={24} />{/if}
  </PersonRow>
{/snippet}

<ul aria-label={text.players}>
  {#each room.players as player (player.id)}
    <li class={{ away: player.presence !== 'online' }}>
      {#if player === room.me}
        {@render about(player, true)}
      {:else}
        <button onclick={() => room.people.look(player.id)}>{@render about(player, false)}</button>
      {/if}
    </li>
  {/each}
</ul>

<style>
  ul {
    --row: calc(74 * var(--u));

    margin: 0;
    padding: 0;
    list-style: none;
  }

  button {
    display: block;
    width: 100%;
    text-align: left;
  }

  .away {
    opacity: 0.6;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) ul {
    --row: calc(60 * var(--u));

    padding: 0 calc(14 * var(--u));
  }
</style>
