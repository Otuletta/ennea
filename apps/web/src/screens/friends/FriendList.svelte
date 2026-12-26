<script lang="ts">
  import type { Person } from '@sudoku/model';

  import PersonRow from '../../components/PersonRow.svelte';
  import Pill from '../../components/Pill.svelte';
  import Side from '../../components/Side.svelte';
  import { rise } from '../../components/transitions';
  import { colorOf } from '../../friends/color';
  import { friends } from '../../friends/friends.svelte';
  import { text } from '../../text';
  import type { FriendDesk } from './friend-desk.svelte';

  interface Props {
    desk: FriendDesk;
    isOpening: boolean;
    oninvite: (person: Person) => void;
  }

  let { desk, isOpening, oninvite }: Props = $props();

  $effect(() => friends.lookClosely());
</script>

<Side>
  <ul aria-label={text.yourFriends}>
    {#each friends.people as person, index (person.id)}
      {const name = $derived(person.name || text.nameless)}
      {const isChosen = $derived(person === desk.person)}
      <li class={{ chosen: isChosen }} in:rise|global={{ delay: Math.min(index, 8) * 35 }}>
        <button aria-pressed={isChosen} onclick={() => desk.choose(person)}>
          <PersonRow color={colorOf(person.id)} {name} detail={text.personStatus(person)} />
        </button>
        {#if isChosen || person.bond === 'asked'}
          {null}
        {:else if person.bond === 'asks'}
          <Pill
            main
            slim
            disabled={desk.isBusy}
            aria-label={text.acceptPerson(name)}
            onclick={() => desk.accept(person)}
          >
            {text.accept}
          </Pill>
        {:else if person.isOnline}
          <Pill
            slim
            disabled={isOpening}
            aria-label={text.invitePerson(name)}
            onclick={() => oninvite(person)}
          >
            {text.invite}
          </Pill>
        {/if}
      </li>
    {/each}
  </ul>
</Side>

<style>
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    align-items: center;
    gap: calc(14 * var(--u));
    margin: 0 calc(-10 * var(--u));
    padding-right: calc(10 * var(--u));
    border-radius: calc(30 * var(--u));
    transition: background 0.2s ease;
  }

  .chosen {
    background: var(--chip);
  }

  button {
    flex: 1;
    min-width: 0;
    padding-left: calc(10 * var(--u));
    border-radius: inherit;
    text-align: left;
  }

  button:focus-visible {
    outline-offset: -4px;
  }
</style>
