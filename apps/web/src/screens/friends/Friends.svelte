<script lang="ts">
  import { untrack } from 'svelte';

  import type { Person } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import Frame from '../../components/Frame.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Title from '../../components/Title.svelte';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { createRoom } from '../../room/api';
  import { Opening } from '../../room/opening.svelte';
  import Entrance from '../../ropes/Entrance.svelte';
  import { text, weekText } from '../../text';
  import AccountGate from './AccountGate.svelte';
  import AddFriend from './AddFriend.svelte';
  import FriendActions from './FriendActions.svelte';
  import FriendList from './FriendList.svelte';
  import WeekTable from './WeekTable.svelte';
  import YourNumber from './YourNumber.svelte';
  import { FriendDesk } from './friend-desk.svelte';

  let { number }: { number?: string } = $props();

  const desk = new FriendDesk();
  const opening = new Opening();

  const isMember = $derived(account.profile !== null);
  const isResting = $derived(desk.step === 'list' || desk.step === 'week');
  const isLonely = $derived(
    desk.step === 'list' && friends.view !== null && friends.people.length === 0,
  );
  const problem = $derived(opening.hasFailed ? text.notOpened : desk.problem);
  const detail = $derived(problem || desk.message || (isLonely ? text.addAdvice : ''));
  const title = $derived.by(() => {
    if (desk.step === 'adding') return text.addFriend;
    if (desk.step === 'week') return weekText.title;
    return isLonely ? text.noFriends : text.friends;
  });

  $effect.pre(() => {
    if (number) untrack(() => desk.add(number));
  });

  $effect(() => {
    if (number && !desk.isAdding) router.replace({ screen: 'friends' });
  });

  function invite({ id }: Person): Promise<void> {
    return opening.enter(async () => {
      const room = await createRoom();
      await friends.act({ type: 'invite', person: id, room });
      return room;
    });
  }
</script>

{#if !isMember}
  <AccountGate advice={number ? text.linkNeedsAccount : text.friendsNeedAccount} />
{:else}
  <Frame>
    {#snippet picture()}
      {#if isLonely}<div style:--lift={40}><Entrance /></div>{/if}
    {/snippet}

    {#snippet corner()}
      {#if layout.isStacked && isResting}
        {#if !isLonely}<YourNumber />{/if}
      {:else if layout.isStacked}
        <RoundButton icon="close" label={text.back} onclick={() => desk.back()} />
      {/if}
    {/snippet}

    <div class={{ adding: desk.step === 'adding' }}>
      <Title {title} {detail} isAlert={problem !== ''} small>
        {#if isResting && (isLonely || !layout.isStacked)}<YourNumber titled />{/if}
      </Title>
    </div>

    {#if desk.step === 'adding'}
      <AddFriend {desk} />
    {:else if desk.step === 'week'}
      <WeekTable week={desk.week} />
    {:else if !isLonely}
      <FriendList {desk} isOpening={opening.isBusy} oninvite={invite} />
    {/if}

    {#snippet actions()}
      <FriendActions {desk} isOpening={opening.isBusy} oninvite={invite} />
    {/snippet}
  </Frame>
{/if}

<style>
  :global(:is([data-layout='tall'], [data-layout~='upright'])) .adding {
    padding-top: calc(16 * var(--u));
  }
</style>
