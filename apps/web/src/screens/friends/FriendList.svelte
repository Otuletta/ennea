<script lang="ts">
  import type { Person } from '@sudoku/model';

  import Figures from '../../components/Figures.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import { initialOf } from '../../components/glyphs';
  import type { Figure } from '../../components/lineup';
  import { rise } from '../../components/transitions';
  import { colorOf } from '../../friends/color';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { tintOf } from '../../room/colors';
  import { text } from '../../text';
  import type { FriendDesk } from './friend-desk.svelte';

  interface Props {
    desk: FriendDesk;
    isOpening: boolean;
    oninvite: (person: Person) => void;
  }

  const COMFORTABLE = 5;
  const CROWDED = 8;

  let { desk, isOpening, oninvite }: Props = $props();

  const crowd = $derived(Math.max(COMFORTABLE, Math.min(CROWDED, friends.people.length)));
  const size = $derived(
    layout.isStacked ? 62 : (layout.isTurned ? 150 : 340) * (COMFORTABLE / crowd),
  );

  $effect(() => friends.lookClosely());

  function figureOf({ id, name, bond, isOnline }: Person): Figure {
    const look = bond === 'asked' ? 'dashed' : bond === 'friend' && !isOnline ? 'faint' : undefined;
    return { glyph: initialOf(name), color: tintOf(colorOf(id)), look };
  }
</script>

<ul aria-label={text.yourFriends} class={{ choosing: desk.person }} style:--crowd={crowd}>
  {#each friends.people as person, index (person.id)}
    {const name = $derived(person.name || text.nameless)}
    {const isChosen = $derived(person === desk.person)}
    <li class={{ chosen: isChosen }} in:rise|global={{ delay: Math.min(index, 8) * 45 }}>
      <button class="person" aria-pressed={isChosen} onclick={() => desk.choose(person)}>
        <span class="figure"><Figures {size} figures={[figureOf(person)]} /></span>
        <span class="who">
          <b>{name}</b>
          <small class={{ online: person.bond === 'friend' && person.isOnline }}>
            {text.personStatus(person)}
          </small>
        </span>
      </button>
      <div class="answers">
        {#if person.bond === 'asks'}
          <RoundButton
            filled
            icon="close"
            label={text.declinePerson(name)}
            disabled={desk.isBusy}
            onclick={() => desk.decline(person)}
          />
          <RoundButton
            main
            icon="check"
            label={text.acceptPerson(name)}
            disabled={desk.isBusy}
            onclick={() => desk.accept(person)}
          />
        {:else if person.bond === 'friend' && person.isOnline && !isChosen}
          <Pill
            slim
            disabled={isOpening}
            aria-label={text.invitePerson(name)}
            onclick={() => oninvite(person)}
          >
            {text.invite}
          </Pill>
        {/if}
      </div>
    </li>
  {/each}
</ul>

<style>
  ul {
    position: absolute;
    top: calc(200 * var(--u));
    right: 0;
    left: 0;
    display: flex;
    justify-content: space-between;
    margin: 0;
    padding: 0 calc(56 * var(--u));
    overflow-x: auto;
    list-style: none;
    scrollbar-width: none;
  }

  ul::before {
    content: '';
    position: absolute;
    top: calc(270 * var(--u));
    right: calc(56 * var(--u));
    left: calc(56 * var(--u));
    height: calc(2 * var(--u));
    border-radius: 9px;
    background: var(--rule);
  }

  li {
    display: flex;
    flex: 1 0 calc(1328 / var(--crowd) * var(--u));
    flex-direction: column;
    align-items: center;
    max-width: calc(1328 / var(--crowd) * var(--u));
    transition: opacity 0.35s ease;
  }

  li:only-child,
  li:first-child:nth-last-child(2),
  li:first-child:nth-last-child(2) ~ li {
    flex-basis: calc(340 * var(--u));
    max-width: none;
  }

  .choosing li:not(.chosen) {
    opacity: 0.32;
  }

  .person {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    border-radius: calc(20 * var(--u));
  }

  .figure {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: calc(270 * var(--u));
    transition: translate 0.4s var(--bounce);
  }

  .who {
    max-width: 100%;
    padding: 0 calc(8 * var(--u));
  }

  b,
  small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  b {
    margin-top: calc(34 * var(--u));
    font-size: max(18px, calc(31 * var(--u)));
    font-weight: 600;
    line-height: 1.2;
  }

  small {
    margin-top: calc(4 * var(--u));
    color: var(--soft);
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.4;
  }

  .online {
    color: var(--streak);
  }

  .answers {
    display: flex;
    gap: calc(12 * var(--u));
    align-items: center;
    height: calc(58 * var(--u));
    margin-top: calc(24 * var(--u));
  }

  @media (hover: hover) {
    .person:hover .figure {
      translate: 0 calc(-8 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    ul {
      position: static;
      flex: 1;
      flex-direction: column;
      justify-content: flex-start;
      min-height: 0;
      margin: calc(10 * var(--u)) 0;
      padding: 0;
      overflow: hidden auto;
    }

    ul::before {
      display: none;
    }

    li,
    li:only-child,
    li:first-child:nth-last-child(2),
    li:first-child:nth-last-child(2) ~ li {
      flex: 1 0 max(64px, calc(76 * var(--u)));
      flex-direction: row;
      max-width: none;
      max-height: calc(104 * var(--u));
      border-bottom: 1px solid var(--rule);
    }

    li:last-child {
      border: 0;
    }

    .person {
      flex: 1;
      flex-direction: row;
      gap: calc(14 * var(--u));
      min-width: 0;
      height: 100%;
      text-align: left;
    }

    .figure {
      flex: none;
      align-items: center;
      width: calc(56 * var(--u));
      height: auto;
    }

    .who {
      flex: 1;
      min-width: 0;
      padding: 0;
    }

    b {
      margin: 0;
      font-size: max(17px, calc(20 * var(--u)));
      font-weight: 500;
    }

    small {
      margin-top: calc(1 * var(--u));
      font-size: max(13.5px, calc(15 * var(--u)));
    }

    .answers {
      flex: none;
      gap: calc(8 * var(--u));
      height: auto;
      margin: 0;
    }

    .person:hover .figure {
      translate: none;
    }
  }

  :global([data-layout~='turned']) {
    ul {
      position: static;
      flex: 1;
      align-items: flex-start;
      min-height: 0;
      padding: 0;
    }

    ul::before {
      display: none;
    }

    li {
      flex-basis: max(104px, calc(796 / var(--crowd) * var(--u)));
      max-width: max(104px, calc(796 / var(--crowd) * var(--u)));
    }

    .figure {
      height: calc(118 * var(--u));
    }

    b {
      margin-top: calc(10 * var(--u));
      font-size: max(15px, calc(17 * var(--u)));
    }

    small {
      margin-top: 0;
      font-size: max(12.5px, calc(13.5 * var(--u)));
    }

    .answers {
      height: 44px;
      margin-top: calc(6 * var(--u));
    }
  }
</style>
