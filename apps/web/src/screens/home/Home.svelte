<script lang="ts">
  import type { Level } from '@sudoku/model';
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  import { account } from '../../account/account.svelte';
  import Bar from '../../components/Bar.svelte';
  import BarButton from '../../components/BarButton.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { currentDay } from '../../daily/current-day';
  import { dailyGame, hasDailyGame } from '../../daily/daily-game.svelte';
  import { dateOf } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { startGame, unfinishedGame, unfinishedLevels } from '../../solo/current-game.svelte';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { chosenLevel, chosenLimit } from '../../solo/preferences.svelte';
  import { LEVELS, clock, text } from '../../text';
  import { language } from '../../text/language.svelte';
  import Dock from './Dock.svelte';
  import Go from './Go.svelte';
  import Levels from './Levels.svelte';
  import Limits from './Limits.svelte';
  import Row from './Row.svelte';
  import { swipe } from './swipe';

  const ITEMS = Object.keys(LEVELS) as Level[];
  const DAILY_LIMIT = 3;
  const STEPS: Record<string, 1 | -1> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
  };

  const FOLLOWED = 0.45;

  const pull = new Spring(0, { stiffness: 0.2, damping: 0.6 });

  let isDaily = $state(false);
  let daily = $state.raw<SoloGame | null>(null);

  const halfway = unfinishedLevels();
  const day = $derived(currentDay());
  const isDone = $derived(dailyRecord.has(day));
  const streak = $derived(dailyRecord.streakOn(day).length);
  const dailyState = $derived(text.dailyState(isDone, streak));
  const waiting = $derived(isDaily ? daily : unfinishedGame(chosenLevel.current));
  const time = $derived(waiting ? clock(waiting.seconds) : undefined);
  const label = $derived.by(() => {
    const name = isDaily ? dailyState : LEVELS[chosenLevel.current];
    return time
      ? `${text.continueGame}, ${name}, ${time}`
      : isDaily
        ? `${text.play}, ${name}`
        : text.play;
  });

  function lookAgain() {
    if (document.visibilityState === 'visible') void account.syncProgress();
  }

  function pick(level: Level) {
    isDaily = false;
    chosenLevel.current = level;
  }

  function toggleDaily() {
    isDaily = !isDaily;
    daily = !isDone && hasDailyGame(day) ? dailyGame(day) : null;
  }

  function step(by: 1 | -1) {
    pick(ITEMS[(ITEMS.indexOf(chosenLevel.current) + by + ITEMS.length) % ITEMS.length]!);
  }

  function drag(distance: number) {
    void pull.set(distance * FOLLOWED, { instant: prefersReducedMotion.current });
  }

  function play() {
    waiting?.resume();
    if (isDaily) return playDaily();
    if (!waiting) startGame(chosenLevel.current);
    router.go({ screen: 'solo' });
  }

  function playDaily() {
    if (!isDone) dailyGame(day);
    router.go({ screen: isDone ? 'calendar' : 'daily' });
  }

  function renew() {
    startGame(chosenLevel.current);
    router.go({ screen: 'solo' });
  }

  function steer(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const by = STEPS[event.key];
    if (by) step(by);
    else if (event.key === 'Enter' && event.target === document.body) play();
    else return;
    event.preventDefault();
  }
</script>

<svelte:window onkeydown={steer} />
<svelte:document onvisibilitychange={lookAgain} />

{#snippet dock()}
  <Dock date={dateOf(day).getUTCDate()} dailyLabel={dailyState} {isDaily} ondaily={toggleDaily} />
{/snippet}

<main {@attach swipe(step, drag)}>
  <h1 class="hidden">{text.title}</h1>
  <Bar middle={layout.isTurned ? dock : undefined}>
    <BarButton
      label={text.speak[language.other]}
      tip={text.languages[language.other]}
      onclick={() => language.choose(language.other)}
    >
      {language.other.toUpperCase()}
    </BarButton>
    <ThemeButton />
    <BarButton
      icon="settings"
      label={text.settings}
      onclick={() => router.go({ screen: 'settings' })}
    />
    {#if account.isOffered}
      <BarButton
        icon="person"
        label={text.account}
        onclick={() => router.go({ screen: 'account' })}
      />
    {/if}
  </Bar>

  <div class="stage">
    <Row pick={isDaily ? 'daily' : chosenLevel.current} pull={pull.current} />
  </div>
  {#if !layout.isTurned}<div class="dock">{@render dock()}</div>{/if}
  <div class="choices">
    <Levels chosen={isDaily ? 'daily' : chosenLevel.current} {halfway} onpick={pick} />
    <Limits
      limit={isDaily ? DAILY_LIMIT : chosenLimit.current}
      isFixed={isDaily}
      onpick={(limit) => (chosenLimit.current = limit)}
    />
  </div>
  <div class="start">
    <Go
      {label}
      {time}
      streak={isDaily ? streak : 0}
      isDone={isDaily && isDone}
      onplay={play}
      onrenew={waiting && !isDaily ? renew : undefined}
    />
  </div>
</main>

<style>
  main {
    position: relative;
    width: min(100vw, calc(1440 * var(--u)));
    height: 100dvh;
    margin: 0 auto;
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
  }

  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    overflow: clip;
    clip-path: inset(50%);
  }

  .stage {
    --floor: calc(50% + 90 * var(--u));

    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .dock {
    --part: dock;

    position: absolute;
    top: max(68px, calc(112 * var(--u)));
    right: calc(44 * var(--u));
  }

  .choices {
    --part: choices;

    position: absolute;
    bottom: calc(36 * var(--u));
    left: calc(44 * var(--u));
  }

  .start {
    --part: start;

    position: absolute;
    right: calc(56 * var(--u));
    bottom: calc(44 * var(--u));
  }

  :global([data-layout='wide']) .choices :global([data-tip])::after {
    top: auto;
    bottom: calc(100% + 4px);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    main {
      display: grid;
      grid-template-rows: auto 6fr auto auto 1fr auto;
      width: min(100vw, calc(480 * var(--u)));
      padding: env(safe-area-inset-top) 0
        max(calc(env(safe-area-inset-bottom) + 2 * var(--u)), calc(14 * var(--u)));
    }

    .stage {
      --floor: 60%;

      position: relative;
      min-height: 0;
    }

    .choices,
    .start,
    .dock {
      position: static;
      padding: 0 calc(18 * var(--u));
    }

    .choices {
      display: grid;
      gap: calc(14 * var(--u));
    }

    .start {
      margin-top: calc(14 * var(--u));
    }

    .dock {
      grid-row: 6;
    }
  }

  :global([data-layout='tall']) .stage {
    margin: 0 calc(-40 * var(--u));
  }

  :global([data-layout~='turned']) {
    main {
      display: grid;
      grid-template:
        'bar bar' auto
        'stage stage' minmax(0, 1fr)
        'levels side' auto
        'levels start' auto / minmax(0, 1.05fr) minmax(0, 1fr);
      gap: 0 calc(28 * var(--u));
      width: min(100vw, calc(800 * var(--u)));
      padding: calc(6 * var(--u)) max(env(safe-area-inset-right), calc(22 * var(--u)))
        max(env(safe-area-inset-bottom), calc(12 * var(--u)))
        max(env(safe-area-inset-left), calc(22 * var(--u)));
    }

    main > :global(header) {
      grid-area: bar;
      padding: 0;
    }

    .stage {
      --floor: 74%;

      position: relative;
      grid-area: stage;
    }

    .choices {
      display: contents;
    }

    .choices > :global(.levels) {
      grid-area: levels;
      align-self: end;
    }

    .choices > :global(.limits) {
      grid-area: side;
    }

    .start {
      position: static;
      grid-area: start;
      align-self: end;
    }
  }
</style>
