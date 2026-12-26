<script lang="ts">
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { powersText as text } from '../../../text';
  import RoomPanel from '../RoomPanel.svelte';
  import DeckSummary from './DeckSummary.svelte';
  import TargetList from './TargetList.svelte';

  let { room, arsenal }: { room: Room; arsenal: Arsenal } = $props();

  const isAiming = $derived(room.powers === 'target' && arsenal.held !== null);
  const isRescue = $derived(room.mode === 'coop');
  const close = () => (room.powers = null);
</script>

<RoomPanel
  title={isAiming ? text.toWhom : text.inThisGame}
  step={isAiming ? 'target' : 'deck'}
  onclose={close}
>
  {#if isAiming}
    <TargetList {arsenal} {isRescue} onpick={close} />
  {:else}
    <DeckSummary deck={arsenal.deck} {isRescue} />
  {/if}
</RoomPanel>
