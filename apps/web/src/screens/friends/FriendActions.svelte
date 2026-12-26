<script lang="ts">
  import type { Person } from '@sudoku/model';

  import Actions from '../../components/Actions.svelte';
  import Pill from '../../components/Pill.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { text } from '../../text/es';
  import { weekText } from '../../text/week';
  import type { FriendDesk } from './friend-desk.svelte';

  interface Props {
    desk: FriendDesk;
    isOpening: boolean;
    oninvite: (person: Person) => void;
  }

  let { desk, isOpening, oninvite }: Props = $props();

  const { person, step, isBusy, entry } = $derived(desk);

  function goBack(event: KeyboardEvent) {
    if (event.key === 'Escape') desk.back();
  }
</script>

<svelte:window onkeydown={goBack} />

{#key step}
  <Actions>
    {#if step === 'list'}
      <Pill large onclick={() => desk.compare()}>{weekText.open}</Pill>
      <Pill large main onclick={() => desk.add()}>{text.addFriend}</Pill>
    {:else}
      <Pill large onclick={() => desk.back()}>{step === 'removing' ? text.cancel : text.back}</Pill>
    {/if}
    {#if step === 'adding'}
      {#if layout.isPhone}
        <Pill large disabled={entry.code === ''} onclick={() => entry.erase()}>{text.erase}</Pill>
      {/if}
      <Pill
        large
        main={entry.isComplete}
        disabled={isBusy || !entry.isComplete}
        onclick={() => desk.ask()}
      >
        {layout.isPhone ? text.send : text.sendRequest}
      </Pill>
    {:else if person && step === 'asks'}
      <Pill large disabled={isBusy} onclick={() => desk.decline(person)}>{text.decline}</Pill>
      <Pill large main disabled={isBusy} onclick={() => desk.accept(person)}>{text.accept}</Pill>
    {:else if person && step === 'asked'}
      <Pill large disabled={isBusy} onclick={() => desk.remove(person)}>{text.cancelRequest}</Pill>
    {:else if person && step === 'removing'}
      <Pill large main disabled={isBusy} onclick={() => desk.remove(person)}>{text.remove}</Pill>
    {:else if person}
      <Pill large onclick={() => desk.startRemoving()}>{text.remove}</Pill>
      <Pill large main disabled={isOpening} onclick={() => oninvite(person)}>{text.invite}</Pill>
    {/if}
  </Actions>
{/key}
