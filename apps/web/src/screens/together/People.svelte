<script lang="ts">
  import Avatar from '../../components/Avatar.svelte';
  import Icon from '../../components/Icon.svelte';
  import { rise } from '../../components/transitions';
  import { friends } from '../../friends/friends.svelte';
  import { text } from '../../text/es';
  import type { FriendDesk } from './friend-desk.svelte';

  let { desk }: { desk: FriendDesk } = $props();

  $effect(() => friends.lookClosely());
</script>

<section class="people" aria-label={text.yourFriends} in:rise|global={{ delay: 120 }}>
  <h2>{text.yourFriends}</h2>
  <button class={['person', { chosen: desk.isAdding }]} onclick={() => desk.add()}>
    <span class="name">{text.addFriend}</span>
    <i><Icon name="plus" size={26} /></i>
  </button>
  {#if friends.people.length > 0}
    <ul>
      {#each friends.people as person (person.id)}
        {const name = $derived(person.name || text.nameless)}
        <li in:rise>
          <button
            class={['person', person.bond, { chosen: person === desk.person }]}
            aria-pressed={person === desk.person}
            onclick={() => desk.choose(person)}
          >
            <span class="name">{name}</span>
            <small>{text.personStatus(person)}</small>
            <Avatar id={person.id} {name} isOnline={person.isOnline} />
          </button>
        </li>
      {/each}
    </ul>
  {:else if friends.view}
    <p>{text.noFriends}</p>
  {/if}
</section>

<style>
  .people {
    --avatar: calc(48 * var(--u));

    display: flex;
    flex-direction: column;
    align-items: stretch;
    width: calc(290 * var(--u));
    max-height: calc(640 * var(--u));
    margin-right: calc(-12 * var(--u));
  }

  h2 {
    margin: 0 calc(12 * var(--u)) calc(10 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
    font-weight: inherit;
    text-align: right;
    color: var(--soft);
  }

  ul {
    min-height: 0;
    margin: 0;
    padding: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    list-style: none;
  }

  .person {
    display: grid;
    flex: none;
    grid-template: 'name face' auto 'status face' auto / minmax(0, 1fr) auto;
    align-items: center;
    column-gap: calc(14 * var(--u));
    width: 100%;
    padding: calc(9 * var(--u)) calc(12 * var(--u));
    border-radius: calc(40 * var(--u));
    overflow: clip;
    text-align: right;
    transition: background 0.2s ease;
  }

  .person > :global(:is(.avatar, i)) {
    grid-area: face;
  }

  i {
    display: grid;
    place-items: center;
    width: var(--avatar);
    height: var(--avatar);
    border-radius: 50%;
    background: var(--chip);
  }

  .name {
    grid-area: name;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 500;
    line-height: 1.25;
  }

  .name:has(+ i) {
    grid-row: 1 / 3;
  }

  small {
    grid-area: status;
    font-size: max(12px, calc(15 * var(--u)));
    line-height: 1.3;
    color: var(--soft);
  }

  .asks small {
    font-weight: 600;
    color: var(--amber);
  }

  .chosen {
    background: var(--chip);
  }

  p {
    margin: calc(12 * var(--u)) calc(12 * var(--u)) 0 auto;
    max-width: calc(210 * var(--u));
    font-size: max(13px, calc(17 * var(--u)));
    line-height: 1.4;
    text-align: right;
    text-wrap: balance;
    color: var(--soft);
  }

  @media (hover: hover) {
    .person:hover {
      background: var(--chip);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .people {
      --avatar: calc(62 * var(--u));

      flex: 1;
      flex-direction: row;
      width: auto;
      min-width: 0;
      margin: 0;
    }

    h2 {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: 0;
      overflow: hidden;
      clip-path: inset(50%);
    }

    ul {
      display: flex;
      overflow: auto hidden;
      scroll-snap-type: x proximity;
    }

    li {
      flex: none;
      scroll-snap-align: start;
    }

    .person {
      grid-template: 'face' auto 'name' auto 'status' auto / minmax(0, 1fr);
      justify-items: center;
      width: calc(104 * var(--u));
      padding: calc(8 * var(--u)) calc(2 * var(--u));
      border-radius: calc(26 * var(--u));
      text-align: center;
    }

    .name {
      grid-row: auto;
      max-width: 100%;
      margin-top: calc(6 * var(--u));
      font-size: max(13px, calc(18 * var(--u)));
    }

    small {
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: max(11px, calc(14 * var(--u)));
    }

    p {
      align-self: center;
      max-width: calc(300 * var(--u));
      margin: 0 0 0 calc(14 * var(--u));
      text-align: left;
    }
  }

  :global([data-layout~='upright']) .people {
    margin: calc(14 * var(--u)) 0 0;
  }

  :global([data-layout~='turned']) {
    .people {
      --avatar: calc(42 * var(--u));

      width: 100%;
      max-height: calc(100dvh - var(--bar) - 48 * var(--u));
      margin: 0;
    }

    h2 {
      display: none;
    }

    .person {
      min-height: 44px;
      column-gap: calc(8 * var(--u));
      padding: calc(4 * var(--u)) 0;
    }

    .name {
      font-size: max(14px, calc(18 * var(--u)));
    }

    small {
      font-size: max(11px, calc(13 * var(--u)));
    }

    p {
      margin: calc(6 * var(--u)) 0 0;
    }
  }
</style>
