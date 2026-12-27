<script lang="ts">
  import Pill from '../../components/Pill.svelte';
  import { rise } from '../../components/transitions';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { MODE_DETAILS, powersText, text } from '../../text';
  import DeckList from './powers/DeckList.svelte';

  let { room, match }: { room: Room; match: Match } = $props();

  const detail = $derived(
    room.mode === 'duel' && room.players.length > 2 ? text.duelInTeams : MODE_DETAILS[room.mode],
  );
</script>

<section class={{ dealt: match.arsenal }} in:rise>
  <p>{detail}</p>
  {#if match.arsenal}
    <DeckList deck={match.arsenal.deck} isRescue={room.mode === 'coop'} />
    <Pill slim onclick={() => room.showPowers('deck')}>{powersText.about}</Pill>
  {/if}
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: calc(28 * var(--u));
  }

  p {
    margin: 0;
    font-size: max(15px, calc(24 * var(--u)));
    line-height: 1.4;
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    section {
      gap: calc(10 * var(--u));
      justify-content: center;
    }

    p {
      font-size: max(14px, calc(18 * var(--u)));
    }

    .dealt p {
      display: none;
    }
  }
</style>
