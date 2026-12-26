<script lang="ts">
  import { untrack } from 'svelte';

  import type { Person } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import AccountButton from '../../components/AccountButton.svelte';
  import CodeKeys from '../../components/CodeKeys.svelte';
  import Logo from '../../components/Logo.svelte';
  import Panel from '../../components/Panel.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { createRoom } from '../../room/api';
  import { Opening } from '../../room/opening.svelte';
  import { text } from '../../text/es';
  import { weekText } from '../../text/week';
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
  const problem = $derived(opening.hasFailed ? text.notOpened : desk.problem);
  const advice = $derived((isMember && desk.message) || text.friendsAdvice);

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

<Scene fluid>
  {#snippet mark()}<Logo />{/snippet}

  {#snippet panel()}
    <Panel hero={isMember && desk.step === 'week' ? weekText.title : text.friends} size="large">
      <div role={problem ? 'alert' : undefined}>{problem || advice}</div>
    </Panel>
  {/snippet}

  {#snippet slab()}
    {#if isMember && desk.step === 'adding'}
      <AddFriend {desk} />
    {:else if isMember && desk.step === 'week'}
      <WeekTable week={desk.week} />
    {:else if isMember}
      <FriendList {desk} isOpening={opening.isBusy} oninvite={invite} />
    {:else if account.status !== 'loading'}
      <AccountGate advice={number ? text.linkNeedsAccount : text.friendsNeedAccount} />
    {/if}
  {/snippet}

  {#snippet deck()}
    {#if isMember}<FriendActions {desk} isOpening={opening.isBusy} oninvite={invite} />{/if}
  {/snippet}

  {#snippet side()}
    {#if isMember && layout.isPhone && desk.step === 'adding'}
      <CodeKeys around={625} onpress={(digit) => desk.entry.type(digit)} />
    {:else if isMember}
      <YourNumber />
    {/if}
  {/snippet}

  {#snippet corner()}
    <RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
    <AccountButton />
    <ThemeButton />
  {/snippet}
</Scene>
