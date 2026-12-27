<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';

  import Figures from '../../components/Figures.svelte';
  import Icon from '../../components/Icon.svelte';
  import { rise } from '../../components/transitions';
  import { colorOf } from '../../friends/color';
  import type { Week } from '../../friends/week.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { tintOf } from '../../room/colors';
  import { OWN_COLOR } from '../../room/teams';
  import { numeral, text, weekText } from '../../text';

  let { week }: { week: Week } = $props();

  let hasStarted = $state(prefersReducedMotion.current);

  const table = $derived(week.view?.table ?? []);
  const most = $derived(Math.max(1, ...table.map(({ points }) => points)));
  const size = $derived(layout.isStacked ? 70 : layout.isTurned ? 64 : 128);
  const lanes = $derived(
    table.map(({ id, name, points, games, isYou }, index) => ({
      id,
      place: String(index + 1),
      name: isYou ? text.you : name || text.nameless,
      games: weekText.games(games),
      points: numeral(points),
      share: points / most,
      tint: tintOf(isYou ? OWN_COLOR : colorOf(id)),
      isYou,
    })),
  );

  $effect(() => void week.load());

  $effect(() => {
    if (lanes.length === 0) return;
    const frame = requestAnimationFrame(() => (hasStarted = true));
    return () => cancelAnimationFrame(frame);
  });

  function lookAgain() {
    if (!document.hidden) void week.load();
  }
</script>

<svelte:document onvisibilitychange={lookAgain} />

{#if week.view}
  <div class="week">
    <ol aria-label={weekText.table}>
      {#each lanes as { id, place, name, games, points, share, tint, isYou }, index (id)}
        <li
          class={{ you: isYou }}
          aria-current={isYou ? 'true' : undefined}
          style:--color={tint}
          style:--share={hasStarted ? share : 0}
          in:rise|global={{ delay: Math.min(index, 8) * 35 }}
        >
          <span class="who"><b>{name}</b><small>{games}</small></span>
          <span class="lane" aria-hidden="true">
            <i></i>
            <span class="runner">
              <Figures still {size} figures={[{ glyph: place, color: tint, isFlat: true }]} />
            </span>
          </span>
          <em>{points}</em>
        </li>
      {/each}
    </ol>
    {#if week.view.last}
      <p><Icon name="crown" size={36} /><span>{weekText.last(week.view.last)}</span></p>
    {/if}
  </div>
{/if}

<style>
  .week {
    position: absolute;
    top: calc(172 * var(--u));
    right: calc(56 * var(--u));
    bottom: calc(62 * var(--u));
    left: calc(56 * var(--u));
    display: flex;
    flex-direction: column;
    gap: calc(28 * var(--u));
  }

  ol {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    margin: 0;
    padding: 0 0 calc(12 * var(--u));
    overflow-y: auto;
    list-style: none;
    scrollbar-width: none;
  }

  li {
    display: grid;
    flex: 1 0 calc(100 * var(--u));
    grid-template-columns: calc(200 * var(--u)) minmax(0, 1fr) calc(170 * var(--u));
    align-items: end;
    max-height: calc(130 * var(--u));
  }

  .who {
    min-width: 0;
    padding-right: calc(16 * var(--u));
  }

  b,
  small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  b {
    font-size: max(18px, calc(31 * var(--u)));
    font-weight: 500;
    line-height: 1.15;
  }

  .you b {
    font-weight: 700;
  }

  small {
    color: var(--soft);
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.3;
  }

  em {
    font-size: calc(50 * var(--u));
    font-style: normal;
    font-weight: 300;
    line-height: 0.86;
    letter-spacing: -0.035em;
    text-align: right;
  }

  .lane {
    --thick: calc(6 * var(--u));

    position: relative;
    height: var(--thick);
    overflow: visible;
    border-radius: 9px;
    background: var(--rule);
  }

  i {
    display: block;
    width: calc(var(--share) * 100%);
    min-width: var(--thick);
    height: 100%;
    border-radius: 9px;
    background: var(--color);
    transition: width 1.1s var(--glide);
  }

  .runner {
    position: absolute;
    bottom: 100%;
    left: max(calc(60 * var(--u)), var(--share) * 100%);
    translate: -100%;
    transition: left 1.1s var(--glide);
  }

  p {
    display: flex;
    align-items: center;
    gap: calc(16 * var(--u));
    margin: 0;
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.35;
  }

  p > :global(svg) {
    color: var(--streak);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .week {
      position: static;
      flex: 1;
      gap: calc(10 * var(--u));
      min-height: 0;
      margin-top: calc(10 * var(--u));
    }

    ol {
      padding: 0;
    }

    li {
      flex-basis: max(66px, calc(72 * var(--u)));
      grid-template:
        'runner who points' auto 'runner lane lane' auto / calc(48 * var(--u)) minmax(0, 1fr)
        auto;
      align-content: center;
      column-gap: calc(12 * var(--u));
      max-height: calc(104 * var(--u));
    }

    .who {
      grid-area: who;
    }

    b {
      font-size: max(17px, calc(20 * var(--u)));
    }

    small {
      font-size: max(13px, calc(14.5 * var(--u)));
    }

    em {
      grid-area: points;
      align-self: center;
      font-size: calc(24 * var(--u));
      line-height: 1;
    }

    .lane {
      --thick: calc(5 * var(--u));

      grid-area: lane;
      margin-top: calc(8 * var(--u));
    }

    .runner {
      right: calc(100% + 12 * var(--u));
      bottom: calc(-1 * var(--u));
      left: auto;
      display: flex;
      justify-content: center;
      width: calc(48 * var(--u));
      translate: none;
    }

    p {
      gap: calc(12 * var(--u));
      font-size: max(14px, calc(16.5 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .week {
      position: static;
      flex: 1;
      gap: calc(8 * var(--u));
      min-height: 0;
    }

    li {
      flex-basis: calc(52 * var(--u));
      grid-template-columns: calc(140 * var(--u)) minmax(0, 1fr) calc(90 * var(--u));
      max-height: calc(66 * var(--u));
    }

    b {
      font-size: max(14.5px, calc(16 * var(--u)));
    }

    small {
      font-size: max(12px, calc(12.5 * var(--u)));
      line-height: 1.15;
    }

    em {
      font-size: calc(25 * var(--u));
    }

    .lane {
      --thick: calc(4 * var(--u));
    }

    .runner {
      left: max(calc(30 * var(--u)), var(--share) * 100%);
    }

    p {
      gap: calc(8 * var(--u));
      font-size: max(12.5px, calc(14 * var(--u)));
    }
  }
</style>
