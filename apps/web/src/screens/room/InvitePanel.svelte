<script lang="ts">
  import type { Person } from '@sudoku/model';

  import Icon from '../../components/Icon.svelte';
  import PersonRow from '../../components/PersonRow.svelte';
  import Pill from '../../components/Pill.svelte';
  import { Sharing } from '../../components/sharing.svelte';
  import { colorOf } from '../../friends/color';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { COPY_LABELS, text } from '../../text';
  import RoomPanel from './RoomPanel.svelte';

  let { code, onclose }: { code: string; onclose: () => void } = $props();

  const sharing = new Sharing();

  let sending = $state<string | null>(null);
  let hasFailed = $state(false);

  const canShare = 'share' in navigator && layout.isPhone;

  $effect(() => friends.lookClosely());

  async function invite({ id }: Person) {
    sending = id;
    hasFailed = false;
    try {
      await friends.act({ type: 'invite', person: id, room: code });
    } catch {
      hasFailed = true;
    } finally {
      sending = null;
    }
  }

  function share() {
    if (canShare) return sharing.share({ title: text.invited(code), url: location.href });
    return sharing.copy(location.href);
  }
</script>

<RoomPanel title={text.invite} {onclose}>
  <div class="invite">
    <p role={hasFailed ? 'alert' : undefined}>{hasFailed ? text.notOpened : text.share}</p>
    <Pill main onclick={share}>
      <Icon name={sharing.state === 'done' ? 'check' : canShare ? 'share' : 'link'} size={26} />
      <span aria-live="polite">
        {sharing.state !== 'idle'
          ? COPY_LABELS[sharing.state]
          : canShare
            ? text.shareLink
            : text.copyLink}
      </span>
    </Pill>
    {#if friends.accepted.length > 0}
      <ul aria-label={text.inviteFriends}>
        {#each friends.accepted as person (person.id)}
          {const name = $derived(person.name || text.nameless)}
          <li>
            <PersonRow color={colorOf(person.id)} {name} detail={text.personStatus(person)}>
              {#if person.isHere || person.isInvited}
                <span class="done">{person.isHere ? text.isHere : text.inviteSent}</span>
              {:else}
                <Pill
                  disabled={sending !== null}
                  aria-label={text.invitePerson(name)}
                  onclick={() => invite(person)}
                >
                  {text.invite}
                </Pill>
              {/if}
            </PersonRow>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</RoomPanel>

<style>
  .invite {
    display: grid;
    justify-items: start;
    gap: calc(18 * var(--u));
  }

  p {
    margin: 0;
    font-size: max(15px, calc(23 * var(--u)));
    line-height: 1.35;
  }

  ul {
    width: 100%;
    margin: calc(6 * var(--u)) 0 0;
    padding: 0;
    list-style: none;
  }

  .done {
    font-size: max(13px, calc(20 * var(--u)));
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .invite {
      gap: calc(12 * var(--u));
      padding: 0 calc(14 * var(--u));
    }

    .invite > :global(button) {
      width: 100%;
    }

    p {
      font-size: max(14px, calc(17 * var(--u)));
    }

    .done {
      font-size: max(13px, calc(15 * var(--u)));
    }
  }
</style>
