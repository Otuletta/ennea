<script lang="ts">
  import type { Player } from '@sudoku/model';
  import { slide } from 'svelte/transition';

  import Icon from '../../../components/Icon.svelte';
  import PersonRow from '../../../components/PersonRow.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text';
  import PersonMenu from './PersonMenu.svelte';

  let { room }: { room: Room } = $props();

  const { people, match } = $derived(room);
  const opened = $derived(people.view === 'person' ? people.chosen : null);

  function statusOf(player: Player): string {
    if (player.presence === 'gone') return text.gaveUp;
    if (player.presence === 'offline') return text.offline;
    if (player === room.host) return text.hosting;
    if (match) return text.points(match.pointsOf(player));
    return player.ready ? text.isReady : text.isPending;
  }

  function toggle({ id }: Player) {
    if (opened === id) people.list();
    else people.look(id);
  }
</script>

{#snippet about(player: Player, isYou: boolean, isOpen: boolean)}
  <PersonRow
    glyph={String(room.players.indexOf(player) + 1)}
    color={room.colorOf(player)}
    look={player.presence === 'online' ? undefined : 'faint'}
    name={isYou ? text.you : player.name}
    detail={statusOf(player)}
  >
    {#if !isYou}<span class={['way', { open: isOpen }]}>
        <Icon name="chevron" size={28} />
      </span>{/if}
  </PersonRow>
{/snippet}

<ul aria-label={text.players}>
  {#each room.players as player (player.id)}
    {const isOpen = $derived(opened === player.id)}
    <li>
      {#if player === room.me}
        {@render about(player, true, false)}
      {:else}
        <button aria-expanded={isOpen} onclick={() => toggle(player)}>
          {@render about(player, false, isOpen)}
        </button>
        {#if isOpen}
          <div role="group" aria-label={player.name} transition:slide={{ duration: 280 }}>
            <PersonMenu {room} person={player} />
          </div>
        {/if}
      {/if}
    </li>
  {/each}
</ul>

<style>
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li:not(:last-child) {
    border-bottom: 1px solid var(--rule);
  }

  button {
    display: block;
    width: 100%;
  }

  .way {
    display: grid;
    transition: rotate 0.28s var(--settle);
  }

  .open {
    rotate: 180deg;
  }
</style>
