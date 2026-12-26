<script lang="ts">
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { powersText as text } from '../../../text/powers';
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
    max-height: min(calc(620 * var(--u)), 70dvh);
    overflow: hidden auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--rule) transparent;
  }

  p {
    margin: calc(10 * var(--u)) calc(14 * var(--u)) calc(12 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
    text-wrap: pretty;
  }

  :global([data-layout~='phone']) .summary {
    max-height: calc(100dvh - 130 * var(--u));
    padding: 0 calc(8 * var(--u));
  }
</style>
