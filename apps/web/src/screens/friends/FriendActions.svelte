<script lang="ts">
  import { FRIEND_NUMBER_LENGTH, type Person } from '@sudoku/model';

  import Pill from '../../components/Pill.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { text, weekText } from '../../text';
  import type { FriendDesk } from './friend-desk.svelte';

  interface Props {
    desk: FriendDesk;
    isOpening: boolean;
    oninvite: (person: Person) => void;
  }

  let { desk, isOpening, oninvite }: Props = $props();

  const { person, step, isBusy, entry } = $derived(desk);
  const missing = $derived(FRIEND_NUMBER_LENGTH - entry.code.length);

  function goBack(event: KeyboardEvent) {
    if (event.key === 'Escape') desk.back();
  }
</script>

<svelte:window onkeydown={goBack} />

{#if step === 'list' || step === 'week'}
  <Pill main onclick={() => desk.add()}>{text.addFriend}</Pill>
  {#if step === 'list'}
    <Pill onclick={() => desk.compare()}>{weekText.title}</Pill>
  {:else}
    <Pill onclick={() => desk.back()}>{text.friends}</Pill>
  {/if}
{:else if step === 'adding'}
  <Pill main disabled={isBusy || missing > 0} onclick={() => desk.ask()}>
    {missing > 0 ? text.digitsLeft(missing) : text.sendRequest}
  </Pill>
{:else if person && step === 'asks'}
  <Pill main disabled={isBusy} onclick={() => desk.accept(person)}>{text.accept}</Pill>
  <Pill disabled={isBusy} onclick={() => desk.decline(person)}>{text.decline}</Pill>
{:else if person && step === 'asked'}
  <Pill disabled={isBusy} onclick={() => desk.remove(person)}>{text.cancelRequest}</Pill>
{:else if person && step === 'removing'}
  <Pill main disabled={isBusy} onclick={() => desk.remove(person)}>{text.remove}</Pill>
  <Pill onclick={() => desk.back()}>{text.cancel}</Pill>
{:else if person}
  <Pill main disabled={isOpening} onclick={() => oninvite(person)}>{text.invite}</Pill>
  <Pill onclick={() => desk.startRemoving()}>{text.remove}</Pill>
{/if}

{#if !layout.isStacked && !['list', 'week', 'removing'].includes(step)}
  <Pill onclick={() => desk.back()}>{text.back}</Pill>
{/if}
