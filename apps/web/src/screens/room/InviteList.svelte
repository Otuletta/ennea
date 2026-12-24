<script lang="ts">
  import type { Person } from '@sudoku/model';

  import Avatar from '../../components/Avatar.svelte';
  import Pill from '../../components/Pill.svelte';
  import { rise } from '../../components/transitions';
  import { friends } from '../../friends/friends.svelte';
  import { text } from '../../text/es';

  let { code, onfail }: { code: string; onfail: () => void } = $props();

  let sending = $state<string | null>(null);

  $effect(() => friends.lookClosely());

  async function invite({ id }: Person) {
    sending = id;
    try {
      await friends.act({ type: 'invite', person: id, room: code });
    } catch {
      onfail();
    } finally {
      sending = null;
    }
  }
</script>

<ul aria-label={text.inviteFriends}>
  {#each friends.accepted as person, index (person.id)}
    {const name = $derived(person.name || text.nameless)}
    <li in:rise|global={{ delay: Math.min(index, 8) * 35 }}>
      <Avatar id={person.id} {name} isOnline={person.isOnline} />
      <span class="who">
        <span class="name">{name}</span>
        <small>{text.personStatus(person)}</small>
      </span>
      {#if person.isHere || person.isInvited}
        <span class="done">{person.isHere ? text.isHere : text.inviteSent}</span>
      {:else}
        <Pill
          main={person.isOnline}
          disabled={sending !== null}
          aria-label={text.invitePerson(name)}
          onclick={() => invite(person)}
        >
          {text.invite}
        </Pill>
      {/if}
    </li>
  {/each}
</ul>

<style>
  ul {
    --avatar: calc(62 * var(--u));

    position: absolute;
    inset: 0;
    margin: 0;
    padding: calc(22 * var(--u)) calc(40 * var(--u));
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    list-style: none;
  }

  li {
    display: flex;
    align-items: center;
    gap: calc(20 * var(--u));
    min-height: max(56px, calc(98 * var(--u)));
  }

  li + li {
    border-top: 1px solid var(--hair);
  }

  .who {
    flex: 1;
    min-width: 0;
  }

  .name {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(17px, calc(30 * var(--u)));
    font-weight: 400;
    line-height: 1.25;
  }

  small,
  .done {
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.3;
    color: var(--soft);
  }

  :global([data-layout~='phone']) ul {
    --avatar: max(38px, calc(62 * var(--u)));
  }
</style>
