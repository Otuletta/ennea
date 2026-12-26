<script lang="ts">
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { powersText as text } from '../../../text';
  import RoomPanel from '../RoomPanel.svelte';
  import DeckList from './DeckList.svelte';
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
    <div class="summary">
      <DeckList deck={arsenal.deck} {isRescue} detailed />
      <p>{text.rules}</p>
    </div>
  {/if}
</RoomPanel>

<style>
  .summary {
    display: grid;
    gap: calc(22 * var(--u));
  }

  p {
    margin: 0;
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .summary {
    gap: calc(14 * var(--u));
    padding: 0 calc(14 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) p {
    font-size: max(13px, calc(14.5 * var(--u)));
  }
</style>
