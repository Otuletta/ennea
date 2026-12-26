<script lang="ts">
  import type { Acquaintance, Player } from '@sudoku/model';

  import { account } from '../../../account/account.svelte';
  import Icon from '../../../components/Icon.svelte';
  import type { IconName } from '../../../components/icons';
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text/es';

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
      <Icon name={icon} size={24} />
      <span>
        {label}{#if detail}<small>{detail}</small>{/if}
      </span>
    </button>
  {/each}
</div>

<style>
  .menu {
    display: grid;
  }

  button {
    display: flex;
    align-items: center;
    gap: calc(16 * var(--u));
    min-height: max(46px, calc(56 * var(--u)));
    padding: calc(6 * var(--u)) calc(16 * var(--u));
    border-radius: calc(22 * var(--u));
    font-size: max(15px, calc(20 * var(--u)));
    font-weight: 500;
    line-height: 1.25;
    text-align: left;
    transition: background 0.2s ease;
  }

  button > :global(svg) {
    flex: none;
  }

  button:disabled {
    color: var(--soft);
  }

  .grave {
    color: var(--wrong);
  }

  small {
    display: block;
    font-size: max(13px, calc(16 * var(--u)));
    font-weight: 450;
  }

  @media (hover: hover) {
    button:enabled:hover {
      background: var(--chip);
    }
  }

  :global([data-layout~='phone']) {
    .menu {
      padding: 0 calc(6 * var(--u));
    }

    button {
      min-height: max(46px, calc(66 * var(--u)));
      font-size: max(16px, calc(23 * var(--u)));
    }

    small {
      font-size: max(13px, calc(18 * var(--u)));
    }
  }
</style>
