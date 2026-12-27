<script lang="ts">
  import { fade } from 'svelte/transition';

  import Figures from '../../components/Figures.svelte';
  import { dissolve, land } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { sound } from '../../sound/sound.svelte';
  import { LEVELS, MODES, MODE_DETAILS, text } from '../../text';
  import DealtDeck from './powers/DealtDeck.svelte';

  interface Props {
    room: Room;
    match: Match;
    beside: boolean;
  }

  let { room, match, beside }: Props = $props();

  const seconds = $derived(Math.max(1, Math.ceil(match.untilStart / 1000)));
  const rule = $derived(
    room.mode === 'duel' && room.players.length > 2 ? text.duelInTeams : MODE_DETAILS[room.mode],
  );
  const size = $derived.by(() => {
    if (layout.isTurned) return 330;
    if (layout.isTall) return 520;
    if (layout.isStacked) return match.arsenal ? 380 : 500;
    return beside ? 620 : 860;
  });

  $effect(() => {
    if (seconds > 0) sound.play('count');
  });
</script>

<section class={{ beside }} out:fade={{ duration: 420 }}>
  <div class="about">
    <span>{LEVELS[room.settings.level]}</span>
    <h1>{MODES[room.mode]}</h1>
    <p>{rule}</p>
  </div>

  <div class="count" role="timer" aria-label={text.startsIn(seconds)}>
    {#key seconds}
      <div class="digit" in:land={{ duration: 620 }} out:dissolve={{ duration: 320 }}>
        <Figures still {size} figures={[{ glyph: String(seconds), ink: 'sand' }]} />
      </div>
    {/key}
  </div>

  {#if match.arsenal}
    <div class="deck"><DealtDeck deck={match.arsenal.deck} /></div>
  {/if}
</section>

<style>
  section {
    position: fixed;
    z-index: 3;
    inset: 0;
    width: min(100vw, calc(1440 * var(--u)));
    margin: 0 auto;
    pointer-events: none;
  }

  section::before {
    content: '';
    position: fixed;
    z-index: -1;
    inset: 0;
    background: var(--ground) var(--backdrop);
  }

  .about {
    position: absolute;
    top: calc(112 * var(--u));
    left: calc(56 * var(--u));
    display: flex;
    flex-direction: column;
    gap: calc(8 * var(--u));
    width: calc(400 * var(--u));
  }

  span {
    color: var(--soft);
    font-size: max(16px, calc(28 * var(--u)));
    line-height: 1.2;
  }

  h1 {
    margin: 0 0 0 -0.04em;
    font-size: calc(78 * var(--u));
    font-weight: 300;
    line-height: 1.04;
    letter-spacing: -0.045em;
  }

  p {
    margin: calc(8 * var(--u)) 0 0;
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
    text-wrap: pretty;
  }

  .count {
    position: absolute;
    top: calc(112 * var(--u));
    right: calc(56 * var(--u));
    bottom: calc(80 * var(--u));
    left: calc(520 * var(--u));
    display: grid;
    place-items: center;
  }

  .beside .count {
    right: calc(420 * var(--u));
  }

  .digit {
    grid-area: 1 / 1;
    display: grid;
  }

  .deck {
    position: absolute;
    bottom: calc(60 * var(--u));
    left: calc(56 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    section {
      display: flex;
      flex-direction: column;
      width: min(100vw, calc(520 * var(--u)));
      padding: calc(env(safe-area-inset-top) + 60 * var(--u)) calc(20 * var(--u))
        max(env(safe-area-inset-bottom), calc(26 * var(--u)));
    }

    .about,
    .count,
    .deck {
      position: static;
      width: auto;
    }

    .about {
      gap: 0;
    }

    span {
      font-size: max(14px, calc(17 * var(--u)));
      line-height: 1.3;
    }

    h1 {
      font-size: calc(44 * var(--u));
      line-height: calc(50 * var(--u));
    }

    p {
      margin-top: calc(4 * var(--u));
      font-size: max(14px, calc(16.5 * var(--u)));
      line-height: 1.34;
    }

    .count {
      flex: 1;
      min-height: 0;
    }
  }

  :global([data-layout~='turned']) {
    section {
      width: min(100vw, calc(844 * var(--u)));
    }

    .about {
      top: calc(64 * var(--u));
      left: calc(24 * var(--u));
      gap: 0;
      width: calc(340 * var(--u));
    }

    span,
    p {
      font-size: max(12.5px, calc(14.5 * var(--u)));
      line-height: 1.3;
    }

    h1 {
      font-size: calc(34 * var(--u));
    }

    p {
      margin-top: calc(2 * var(--u));
    }

    .count {
      top: calc(56 * var(--u));
      right: calc(24 * var(--u));
      bottom: calc(24 * var(--u));
      left: calc(420 * var(--u));
    }

    .deck {
      bottom: calc(14 * var(--u));
      left: calc(24 * var(--u));
    }
  }
</style>
