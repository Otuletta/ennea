<script lang="ts">
  import type { Acquaintance, Player } from '@sudoku/model';

  import { account } from '../../../account/account.svelte';
  import Icon from '../../../components/Icon.svelte';
  import type { IconName } from '../../../components/icons';
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text';

  interface Choice {
    icon: IconName;
    label: string;
    detail?: string;
    isGrave?: boolean;
    act?: () => void;
  }

  let { room, person }: { room: Room; person: Player } = $props();

  const { people } = $derived(room);
  const bond = $derived(people.bondWith(person.id));
  const friendship = $derived(account.profile ? friendshipFor(bond) : needsAccount());
  const choices = $derived.by(() => {
    const isHere = person.presence === 'online';
    const { id, name, team } = person;
    const all: (Choice | false | null)[] = [
      room.canJoin(person) && {
        icon: 'people',
        label: text.joinTeam(name),
        act: () => finish(() => room.joinTeam(team)),
      },
      friendship,
      room.isHost &&
        isHere && {
          icon: 'crown',
          label: text.passHost,
          act: () => finish(() => room.passHost(id)),
        },
      people.reportOf(id) === 'sent'
        ? { icon: 'flag', label: text.reportSent }
        : { icon: 'flag', label: text.report, act: () => (people.view = 'report') },
      room.isHost &&
        person.presence !== 'gone' && {
          icon: 'leave',
          label: text.kick,
          isGrave: true,
          act: () => (people.view = 'kick'),
        },
    ];
    return all.filter((choice) => choice !== false && choice !== null);
  });

  function needsAccount(): Choice {
    return { icon: 'befriend', label: text.befriend, detail: text.befriendWithAccount };
  }

  function friendshipFor(bond: Acquaintance | undefined): Choice | null {
    switch (bond) {
      case 'friend':
        return { icon: 'check', label: text.areFriends };
      case 'asked':
        return { icon: 'check', label: text.friendAsked };
      case 'asks':
        return { icon: 'befriend', label: text.acceptFriend, act: befriend };
      case 'stranger':
        return { icon: 'befriend', label: text.befriend, act: befriend };
      case 'you':
        return null;
      default:
        return {
          icon: 'befriend',
          label: text.befriend,
          detail: bond === 'guest' ? text.playsAsGuest : undefined,
        };
    }
  }

  function befriend() {
    people.befriend(person.id);
  }

  function finish(act: () => void) {
    act();
    people.close();
  }
</script>

<div class="menu">
  {#each choices as { icon, label, detail, isGrave, act } (icon)}
    <button class={{ grave: isGrave }} disabled={!act} onclick={act}>
      <Icon name={icon} size={26} />
      <span>
        {label}{#if detail}<small>{detail}</small>{/if}
      </span>
    </button>
  {/each}
</div>

<style>
  .menu {
    display: grid;
    padding: 0 0 calc(12 * var(--u)) calc(60 * var(--u));
  }

  button {
    display: flex;
    align-items: center;
    gap: calc(14 * var(--u));
    min-height: max(42px, calc(50 * var(--u)));
    font-size: max(15px, calc(20 * var(--u)));
    line-height: 1.25;
    text-align: left;
    transition: translate 0.28s var(--settle);
  }

  button > :global(svg) {
    flex: none;
    color: var(--soft);
  }

  small {
    display: block;
    font-size: max(13px, calc(16.5 * var(--u)));
    color: var(--soft);
  }

  button:disabled {
    color: var(--soft);
  }

  .grave,
  .grave > :global(svg) {
    color: var(--wrong);
  }

  @media (hover: hover) {
    button:enabled:hover {
      translate: calc(4 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .menu {
      padding-left: calc(54 * var(--u));
    }

    button {
      gap: calc(12 * var(--u));
      min-height: max(44px, calc(48 * var(--u)));
      font-size: max(16px, calc(17.5 * var(--u)));
    }

    small {
      font-size: max(13px, calc(14 * var(--u)));
    }
  }

  :global([data-layout~='turned']) .menu {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: calc(20 * var(--u));
    padding-left: calc(46 * var(--u));
  }
</style>
