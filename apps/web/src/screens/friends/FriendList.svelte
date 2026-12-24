<script lang="ts">
  import type { Person } from '@sudoku/model';

  import Avatar from '../../components/Avatar.svelte';
  import Pill from '../../components/Pill.svelte';
  import { rise } from '../../components/transitions';
  import { friends } from '../../friends/friends.svelte';
  import { text } from '../../text/es';
  import type { FriendDesk } from './friend-desk.svelte';

  interface Props {
    desk: FriendDesk;
    isOpening: boolean;
    oninvite: (person: Person) => void;
  }

  let { desk, isOpening, oninvite }: Props = $props();

  $effect(() => friends.lookClosely());
</script>

{#if friends.people.length > 0}
  <ul aria-label={text.yourFriends}>
    {#each friends.people as person, index (person.id)}
      {const name = $derived(person.name || text.nameless)}
      {const isChosen = $derived(person === desk.person)}
      <li class={{ chosen: isChosen }} in:rise|global={{ delay: Math.min(index, 8) * 35 }}>
        <button class="person" aria-pressed={isChosen} onclick={() => desk.choose(person)}>
          <Avatar id={person.id} {name} isOnline={person.isOnline} />
          <span class="who">
            <span class="name">{name}</span>
            <small class={person.bond}>{text.personStatus(person)}</small>
          </span>
        </button>
        {#if isChosen || person.bond === 'asked'}
          {null}
        {:else if person.bond === 'asks'}
          <Pill
            main
            disabled={desk.isBusy}
            aria-label={text.acceptPerson(name)}
            onclick={() => desk.accept(person)}
          >
            {text.accept}
          </Pill>
        {:else}
          <Pill
            main={person.isOnline}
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
{:else if friends.view}
  <div class="nobody" in:rise|global={{ delay: 120 }}>
    <h2>{text.noFriends}</h2>
    <p>{text.addAdvice}</p>
  </div>
{/if}

<style>
  ul {
    --avatar: calc(66 * var(--u));

    position: absolute;
    inset: 0;
    margin: 0;
    padding: calc(20 * var(--u)) calc(20 * var(--u));
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    list-style: none;
  }

  li {
    display: flex;
    align-items: center;
    gap: calc(12 * var(--u));
    padding-right: calc(20 * var(--u));
    border-radius: calc(34 * var(--u));
    transition: background 0.2s ease;
  }

  .person {
    display: flex;
    flex: 1;
    align-items: center;
    gap: calc(20 * var(--u));
    min-width: 0;
    min-height: max(56px, calc(100 * var(--u)));
    padding-left: calc(20 * var(--u));
    border-radius: inherit;
    text-align: left;
  }

  .chosen {
    background: var(--chip);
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

  small {
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.3;
    color: var(--soft);
  }

  .asks {
    font-weight: 600;
    color: var(--amber);
  }

  .nobody {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 calc(80 * var(--u));
    text-align: center;
  }

  h2 {
    margin: 0;
    font-size: calc(52 * var(--u));
    font-weight: 300;
    line-height: 1.12;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  p {
    margin: calc(18 * var(--u)) 0 0;
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
    text-wrap: balance;
    color: var(--soft);
  }

  @media (hover: hover) {
    li:hover {
      background: var(--chip);
    }
  }

  :global([data-layout~='phone']) {
    ul {
      --avatar: max(38px, calc(62 * var(--u)));

      padding: calc(12 * var(--u));
    }

    li {
      padding-right: calc(14 * var(--u));
      border-radius: calc(24 * var(--u));
    }

    .person {
      gap: calc(16 * var(--u));
      padding-left: calc(14 * var(--u));
    }

    .nobody {
      padding: 0 calc(28 * var(--u));
    }

    h2 {
      font-size: calc(42 * var(--u));
    }

    p {
      margin-top: calc(14 * var(--u));
      font-size: max(14px, calc(20 * var(--u)));
    }
  }
</style>
