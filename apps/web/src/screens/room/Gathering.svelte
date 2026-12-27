<script lang="ts">
  import type { Race } from '@sudoku/model';

  import { fetchRecorded } from '../../challenge/api';
  import { raceAgainst } from '../../challenge/recorded';
  import Figures from '../../components/Figures.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import Stage from '../../components/Stage.svelte';
  import type { Figure } from '../../components/lineup';
  import { land } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { tintOf } from '../../room/colors';
  import type { Room } from '../../room/room.svelte';
  import { OWN_COLOR } from '../../room/teams';
  import { LEVELS, MODES, challengeText, clock, list, text } from '../../text';

  const TICK = 200;
  const LONG_WAIT = 20_000;
  const MOST_NAMED = 3;
  const ROLLED = [2, 3, 4, 5, 6, 7, 8, 9];

  let { room, onleave }: { room: Room; onleave: () => void } = $props();

  const openedAt = Date.now();

  let waited = $state(0);
  let now = $state(0);
  let recorded = $state.raw<Race | null>(null);

  const others = $derived(room.players.filter((player) => player !== room.me));
  const untilStart = $derived(room.departsAt === null ? null : Math.max(0, room.departsAt - now));
  const isAlone = $derived(untilStart === null);
  const seconds = $derived(
    untilStart === null ? Math.floor(waited / 1000) : Math.ceil(untilStart / 1000),
  );
  const title = $derived.by(() => {
    if (others.length === 0) return text.searching;
    if (others.length <= MOST_NAMED) return list(others.map(({ name }) => name));
    return text.playersIn(room.players.length);
  });
  const status = $derived.by(() => {
    if (untilStart !== null) return text.startsSoon(seconds);
    return waited > LONG_WAIT ? text.nobodyYet : text.lookingFor;
  });
  const rivals = $derived(
    others.map((player, index): Figure => ({
      glyph: String(index + 2),
      color: tintOf(room.colorOf(player)),
    })),
  );
  const own = $derived([{ glyph: '1', color: tintOf(OWN_COLOR) }]);
  const space = $derived.by((): readonly [number, number] => {
    if (layout.isTurned) return [250, 170];
    if (layout.isStacked) return [layout.isTall ? 250 : 170, layout.isTall ? 330 : 240];
    return [others.length > 1 ? 390 : 330, 384];
  });

  $effect(() => {
    const tick = () => {
      waited = Date.now() - openedAt;
      now = room.now();
    };
    tick();
    const timer = setInterval(tick, TICK);
    return () => clearInterval(timer);
  });

  $effect(() => {
    fetchRecorded(room.settings.level).then(
      (race) => (recorded = race),
      () => undefined,
    );
  });

  function playRecorded() {
    raceAgainst(recorded!);
    room.leave();
    router.go({ screen: 'recorded' });
  }
</script>

{#snippet time()}
  <div class="time">
    <b role="timer" aria-label={clock(seconds)}>{clock(seconds)}</b>
    {#if layout.isStacked}<p role="status">{status}</p>{/if}
  </div>
{/snippet}

<Page
  {title}
  detail="{MODES[room.settings.mode]}, {LEVELS[room.settings.level]}"
  exit={{ icon: 'close', label: text.stopSearching, act: onleave }}
>
  <Stage at={586}>
    <div class="sides">
      <div class="side">
        <Figures figures={own} within={space} />
        {#if layout.isStacked}<p class="who"><b>{text.you}</b>{text.isReady}</p>{/if}
      </div>
      {#if !layout.isStacked}{@render time()}{/if}
      <div class="side">
        {#if rivals.length > 0}
          <div class="arrived" in:land>
            <Figures figures={rivals} within={space} gap={10} />
          </div>
        {:else}
          <div class="rolling">
            {#each ROLLED as digit, index (digit)}
              <div style:--turn={index}>
                <Figures
                  still
                  figures={[{ glyph: String(digit), look: 'dashed' }]}
                  within={space}
                />
              </div>
            {/each}
          </div>
        {/if}
        {#if layout.isStacked}
          <p class="who">
            <b>{text.rival}</b>{rivals.length > 0 ? text.isReady : text.searching}
          </p>
        {/if}
      </div>
    </div>
    {#if layout.isStacked}{@render time()}{/if}

    {#snippet under()}
      {#if !layout.isStacked}
        <p class="who"><b>{text.you}</b>{text.isReady}</p>
        <p class="status" role="status">{status}</p>
        <p class="who">
          <b>{text.rival}</b>{rivals.length > 0 ? text.isReady : text.searching}
        </p>
      {/if}
    {/snippet}
  </Stage>

  {#snippet actions()}
    <Pill icon="close" onclick={onleave}>{text.stopSearching}</Pill>
    {#if recorded && isAlone}
      <Pill main icon="playing" onclick={playRecorded}>{challengeText.playRecording}</Pill>
    {:else if !layout.isStacked}
      <span></span>
    {/if}
  {/snippet}
</Page>

<style>
  .sides {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    width: 100%;
  }

  .side {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: flex-start;
  }

  .side:last-child {
    align-items: flex-end;
  }

  .rolling {
    display: grid;
    justify-items: end;
  }

  .rolling > div {
    grid-area: 1 / 1;
    display: grid;
    align-items: end;
    opacity: 0;
    animation: roll 4s linear infinite;
    animation-delay: calc(var(--turn) * 0.5s - 4s);
  }

  @keyframes roll {
    0% {
      opacity: 0;
    }

    2.5%,
    10% {
      opacity: 1;
    }

    12.5%,
    100% {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .rolling > div {
      animation: none;
    }

    .rolling > :first-child {
      opacity: 1;
    }
  }

  .time {
    flex: none;
    text-align: center;
  }

  .time > b {
    display: block;
    font-size: calc(250 * var(--u));
    font-weight: 300;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    letter-spacing: -0.055em;
    translate: 0 0.159em;
  }

  p {
    margin: 0;
  }

  .who {
    width: calc(300 * var(--u));

    & b {
      display: block;
      color: var(--ink);
      font-size: max(16px, calc(25 * var(--u)));
      font-weight: 600;
      line-height: 1.25;
    }
  }

  .who:last-child {
    text-align: right;
  }

  .status {
    width: calc(440 * var(--u));
    text-align: center;
    text-wrap: balance;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .sides {
      align-items: stretch;
      min-height: 0;
    }

    .side,
    .arrived,
    .rolling > div {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      min-height: 0;
    }

    .side:last-child {
      align-items: center;
    }

    .rolling {
      grid-template-rows: minmax(0, 1fr);
      justify-items: center;
      min-height: 0;
    }

    .who,
    .time {
      flex: none;
    }

    .who,
    .who:last-child {
      width: auto;
      margin-top: calc(22 * var(--u));
      color: var(--soft);
      font-size: max(14px, calc(15 * var(--u)));
      line-height: 1.35;
      text-align: center;

      & b {
        font-size: max(16px, calc(18 * var(--u)));
      }
    }

    .time > b {
      font-size: calc(108 * var(--u));
      line-height: calc(112 * var(--u));
      translate: none;
    }

    .time p {
      max-width: calc(320 * var(--u));
      margin-top: calc(4 * var(--u));
      color: var(--soft);
      font-size: max(14px, calc(17 * var(--u)));
      line-height: 1.36;
      text-wrap: balance;
    }
  }

  :global([data-layout~='turned']) {
    .time > b {
      font-size: calc(120 * var(--u));
    }

    .who {
      width: calc(150 * var(--u));

      & b {
        font-size: max(14px, calc(15.5 * var(--u)));
      }
    }

    .status {
      width: calc(360 * var(--u));
    }
  }
</style>
