<script lang="ts">
  import Pill from '../../components/Pill.svelte';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import Loosening from '../../ropes/Loosening.svelte';
  import { LEVELS, MODES, MODE_DETAILS, powersText, text } from '../../text';
  import DeckList from './powers/DeckList.svelte';

  let { room, match }: { room: Room; match: Match } = $props();

  const detail = $derived(
    room.mode === 'duel' && room.players.length > 2 ? text.duelInTeams : MODE_DETAILS[room.mode],
  );
</script>

<section class={{ dealt: match.arsenal }} in:rise>
  <div>
    <h1>{MODES[room.mode]}</h1>
    <p>{detail}</p>
  </div>
  {#if match.arsenal}
    <DeckList deck={match.arsenal.deck} isRescue={room.mode === 'coop'} />
    <Pill onclick={() => room.showPowers('deck')}>{powersText.about}</Pill>
  {:else if room.mode !== 'duel' || layout.isStacked}
    <div class="rope">
      <Loosening
        name={room.mode === 'coop' ? 'team' : `loosening-${room.settings.level}`}
        loose={0}
        label={LEVELS[room.settings.level]}
      />
    </div>
  {/if}
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: space-between;
    height: 100%;
    padding-top: calc(56 * var(--u));
  }

  h1 {
    margin: 0;
    font-size: calc(64 * var(--u));
    line-height: 1.05;
    letter-spacing: -0.028em;
    overflow-wrap: anywhere;
  }

  p {
    margin: calc(14 * var(--u)) 0 0;
    font-size: max(14px, calc(22 * var(--u)));
    line-height: 1.4;
    text-wrap: pretty;
  }

  .rope {
    height: calc(330 * var(--u));
    margin: 0 0 calc(24 * var(--u)) calc(-150 * var(--u));
    mask-image: linear-gradient(to right, transparent, #000 20%);
  }

  .rope > :global(*) {
    height: 100%;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .rope {
      flex: 1;
      height: auto;
      min-height: 0;
      max-height: calc(300 * var(--u));
      margin: calc(12 * var(--u)) 0 calc(20 * var(--u)) calc(-18 * var(--u));
      mask-image: none;
    }

    section {
      padding-top: 0;
    }

    h1 {
      font-size: calc(32 * var(--u));
    }

    p {
      margin-top: calc(4 * var(--u));
      font-size: max(14px, calc(17 * var(--u)));
      line-height: 1.35;
    }

    .dealt p {
      display: none;
    }
  }

  :global([data-layout~='turned']) {
    .rope {
      display: none;
    }

    section {
      padding-top: calc(4 * var(--u));
    }

    h1 {
      font-size: calc(28 * var(--u));
    }

    p {
      margin-top: calc(4 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
    }

    .dealt p {
      display: none;
    }
  }
</style>
