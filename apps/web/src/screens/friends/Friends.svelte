<script lang="ts">
  import { untrack } from 'svelte';

  import type { Person } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import CodeDesk from '../../components/CodeDesk.svelte';
  import Crowd from '../../components/Crowd.svelte';
  import Page, { type Exit } from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import Stage from '../../components/Stage.svelte';
  import YourNumber from '../../components/YourNumber.svelte';
  import type { Figure } from '../../components/lineup';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { createRoom } from '../../room/api';
  import { tintOf } from '../../room/colors';
  import { Opening } from '../../room/opening.svelte';
  import { OWN_COLOR } from '../../room/teams';
  import { text, weekText } from '../../text';
  import AccountGate from './AccountGate.svelte';
  import FriendList from './FriendList.svelte';
  import WeekTable from './WeekTable.svelte';
  import { FriendDesk } from './friend-desk.svelte';

  let { number }: { number?: string } = $props();

  const desk = new FriendDesk();
  const opening = new Opening();
  const EMPTY_SEATS: Figure[] = [1, 2, 3, 4, 5].map((seat) =>
    seat === 1 ? { glyph: '1', color: tintOf(OWN_COLOR) } : { glyph: String(seat), look: 'dashed' },
  );

  const { step, person } = $derived(desk);
  const isMember = $derived(account.profile !== null);
  const isLonely = $derived(friends.view !== null && friends.people.length === 0);
  const online = $derived(friends.accepted.filter(({ isOnline }) => isOnline).length);
  const problem = $derived(opening.hasFailed ? text.notOpened : desk.problem);
  const detail = $derived.by(() => {
    if (problem || desk.message) return problem || desk.message;
    if (isLonely) return text.addAdvice;
    return online > 0 ? text.onlineNow(online) : '';
  });
  const title = $derived.by(() => {
    if (step === 'adding') return text.addFriend;
    if (step === 'week') return weekText.title;
    return isLonely ? text.noFriends : text.friends;
  });
  const exit = $derived<Exit | undefined>(
    step === 'list' ? undefined : { icon: 'close', label: text.back, act: () => desk.back() },
  );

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

  function goBack(event: KeyboardEvent) {
    if (event.key === 'Escape') desk.back();
  }
</script>

<svelte:window onkeydown={goBack} />

{#if !isMember}
  <AccountGate advice={number ? text.linkNeedsAccount : text.friendsNeedAccount} />
{:else}
  <Page {title} {detail} isAlert={problem !== ''} {exit}>
    {#if step === 'adding'}
      {#if layout.isStacked}<div class="number"><YourNumber /></div>{/if}
      <CodeDesk entry={desk.entry} label={text.theirNumber} onenter={() => desk.ask()} />
    {:else if step === 'week'}
      <WeekTable week={desk.week} />
    {:else if isLonely}
      <Stage at={580}>
        <Crowd
          figures={layout.isStacked ? EMPTY_SEATS.slice(0, 4) : EMPTY_SEATS}
          wide={[1328, 340]}
          stacked={[316, 180]}
          rows={2}
        />
        {#snippet under()}
          {#if !layout.isStacked}<b>{text.you}</b><span>{text.seatsForFriends}</span>{/if}
        {/snippet}
      </Stage>
    {:else}
      <FriendList {desk} isOpening={opening.isBusy} oninvite={invite} />
    {/if}
    {#if layout.isStacked && step === 'list'}<div class="number"><YourNumber /></div>{/if}

    {#snippet actions()}
      {#if step === 'list' || step === 'adding'}
        {#if !layout.isStacked}<YourNumber />{/if}
      {/if}
      {#if step === 'list'}
        <Pill icon="medal" onclick={() => desk.compare()}>{weekText.title}</Pill>
        <Pill main icon="befriend" onclick={() => desk.add()}>{text.addFriend}</Pill>
      {:else if step === 'adding'}
        <Pill main disabled={desk.isBusy || !desk.entry.isComplete} onclick={() => desk.ask()}>
          {desk.entry.isComplete ? text.sendRequest : text.digitsLeft(desk.entry.missing)}
        </Pill>
      {:else if person && step === 'asks'}
        <Pill disabled={desk.isBusy} onclick={() => desk.decline(person)}>{text.decline}</Pill>
        <Pill main disabled={desk.isBusy} onclick={() => desk.accept(person)}>{text.accept}</Pill>
      {:else if person && step === 'asked'}
        <Pill disabled={desk.isBusy} onclick={() => desk.remove(person)}>
          {text.cancelRequest}
        </Pill>
      {:else if person && step === 'removing'}
        <Pill disabled={desk.isBusy} onclick={() => desk.remove(person)}>{text.remove}</Pill>
        <Pill main onclick={() => desk.back()}>{text.cancel}</Pill>
      {:else if person}
        <Pill onclick={() => desk.startRemoving()}>{text.remove}</Pill>
        <Pill main disabled={opening.isBusy} onclick={() => invite(person)}>{text.invite}</Pill>
      {/if}
    {/snippet}
  </Page>
{/if}

<style>
  b {
    color: var(--ink);
    font-size: max(17px, calc(28 * var(--u)));
    font-weight: 600;
    line-height: 1.25;
  }

  .number {
    flex: none;
    margin-top: calc(10 * var(--u));
  }
</style>
