<script lang="ts">
  import type { Level } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import AccountButton from '../../components/AccountButton.svelte';
  import Avatar from '../../components/Avatar.svelte';
  import Dropdown from '../../components/Dropdown.svelte';
  import Icon from '../../components/Icon.svelte';
  import LanguageButton from '../../components/LanguageButton.svelte';
  import LimitPicker from '../../components/LimitPicker.svelte';
  import Logo from '../../components/Logo.svelte';
  import PrivacyLink from '../../components/PrivacyLink.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { today } from '../../daily/calendar';
  import { dailyGame } from '../../daily/daily-game.svelte';
  import { dailyRecord } from '../../daily/record.svelte';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import Relief from '../../relief/Relief.svelte';
  import { discardGame, startGame, unfinishedGame } from '../../solo/current-game.svelte';
  import { chosenLevel, chosenLimit } from '../../solo/preferences.svelte';
  import { LEVELS, LEVEL_DETAILS, courseText, text } from '../../text';
  import LevelPicker from './LevelPicker.svelte';
  import PlayButton from './PlayButton.svelte';
  import ResumePill from './ResumePill.svelte';
  import { swipe } from './swipe';

  const ITEMS = Object.keys(LEVELS) as Level[];
  const MOST_FACES = 3;
  const MINUTE = 60_000;

  let unfinished = $state.raw(unfinishedGame());
  let day = $state(today());

  const isDailyDone = $derived(dailyRecord.has(day));
  const streak = $derived(dailyRecord.streakOn(day).length);
  const online = $derived(friends.accepted.filter(({ isOnline }) => isOnline));

  $effect(() => {
    const timer = setInterval(checkDay, MINUTE);
    return () => clearInterval(timer);
  });

  function checkDay() {
    day = today();
  }

  function lookAgain() {
    checkDay();
    if (document.visibilityState === 'visible') void account.syncProgress();
  }

  function step(by: 1 | -1) {
    const next = ITEMS[ITEMS.indexOf(chosenLevel.current) + by];
    if (next) chosenLevel.current = next;
  }

  function play() {
    startGame(chosenLevel.current);
    router.go({ screen: 'solo' });
  }

  function resume() {
    unfinished?.resume();
    router.go({ screen: 'solo' });
  }

  function playDaily() {
    if (isDailyDone) return router.go({ screen: 'calendar' });
    dailyGame()?.resume();
    router.go({ screen: 'daily' });
  }

  function learn() {
    router.go({ screen: 'course' });
  }

  function discard() {
    discardGame();
    unfinished = null;
  }
</script>

<svelte:document onvisibilitychange={lookAgain} />

{#snippet ways()}
  <nav aria-label={text.moreWays}>
    <button aria-label={text.dailyState(isDailyDone, streak)} onclick={playDaily}>
      {layout.isPhone ? text.dailyShort : text.daily}
      {#if streak > 1}
        <span class={['streak', { lit: isDailyDone }]}>
          <Icon name="streak" size={22} />{streak}
        </span>
      {:else if isDailyDone}
        <Icon name="check" size={22} />
      {/if}
    </button>
    {#if !layout.isUpright}<button onclick={learn}>{courseText.learn}</button>{/if}
    <button onclick={() => router.go({ screen: 'online' })}>{text.online}</button>
    <button onclick={() => router.go({ screen: 'friends' })}>
      {text.friends}
      {#if friends.requests > 0}
        <small aria-label={text.pendingRequests(friends.requests)}>{friends.requests}</small>
      {:else if online.length > 0}
        <span class="faces" role="img" aria-label={text.onlineNow(online.length)}>
          {#each online.slice(0, MOST_FACES) as { id, name } (id)}
            <Avatar {id} name={name || text.nameless} isOnline />
          {/each}
        </span>
      {/if}
    </button>
  </nav>
{/snippet}

<main {@attach swipe(step)}>
  <div class="landscape">
    <h1>{text.title}</h1>
    <Relief level={chosenLevel.current} />
    <div class="veil"></div>
  </div>

  <div class="mark"><Logo /></div>

  <div class="corner">
    {#if layout.isUpright}
      <RoundButton icon="learn" label={courseText.learn} onclick={learn} />
    {:else}
      {@render ways()}
    {/if}
    <AccountButton />
    <LanguageButton />
    <ThemeButton />
  </div>

  <div class="deck">
    {#if unfinished}<ResumePill game={unfinished} onresume={resume} ondiscard={discard} />{/if}
    <div class="dock">
      <LevelPicker
        level={chosenLevel.current}
        onstep={step}
        onpick={(level) => (chosenLevel.current = level)}
        onplay={play}
      />
      {#if layout.isUpright}<p>{LEVEL_DETAILS[chosenLevel.current]}</p>{/if}
      <div class="start">
        <Dropdown
          above
          shown={text.limit(chosenLimit.current)}
          label="{text.mistakeLimit}: {text.limit(chosenLimit.current)}"
          title={text.mistakeLimit}
        >
          <div class="limits"><LimitPicker /></div>
        </Dropdown>
        <PlayButton label={unfinished ? text.newGame : text.play} onclick={play} />
      </div>
    </div>
    {#if layout.isUpright}{@render ways()}{/if}
  </div>

  {#if !layout.isPhone}<div class="footnote"><PrivacyLink /></div>{/if}
</main>

<style>
  main {
    position: relative;
    height: 100dvh;
    overflow: clip;
    touch-action: pan-y pinch-zoom;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  .landscape {
    --part: landscape;

    position: absolute;
    inset: 0;
  }

  h1 {
    margin: calc(20 * var(--u)) 0 0;
    font-size: calc(430 * var(--u));
    font-weight: 250;
    line-height: 1;
    letter-spacing: -0.045em;
    text-align: center;
  }

  .veil {
    position: absolute;
    inset: 66% 0 0;
    background: linear-gradient(transparent, var(--sea));
  }

  .mark {
    --part: mark;

    position: absolute;
    top: calc(44 * var(--u));
    left: calc(64 * var(--u));
    width: calc(46 * var(--u));
  }

  .corner {
    --part: corner;

    position: absolute;
    top: calc(40 * var(--u));
    right: calc(64 * var(--u));
    display: flex;
    gap: calc(8 * var(--u));
  }

  nav {
    display: flex;
    gap: calc(8 * var(--u));
    margin-right: calc(10 * var(--u));
  }

  nav button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35em;
    min-height: max(40px, calc(54 * var(--u)));
    padding: 0 calc(14 * var(--u));
    border-radius: calc(30 * var(--u));
    font-size: max(14px, calc(20 * var(--u)));
    font-weight: 500;
    white-space: nowrap;
    transition: background 0.2s ease;
  }

  small {
    display: inline-block;
    min-width: 1.6em;
    padding: 0 0.4em;
    border-radius: 1em;
    background: var(--amber);
    color: var(--amber-ink);
    font-size: 0.78em;
    font-weight: 700;
    line-height: 1.6;
    text-align: center;
  }

  .streak {
    display: inline-flex;
    align-items: center;
    gap: 0.15em;
    font-variant-numeric: tabular-nums;
  }

  .streak.lit > :global(svg) {
    fill: var(--amber);
    stroke: var(--amber);
  }

  .faces {
    --avatar: 1.5em;

    display: inline-flex;
  }

  .faces > :global(.avatar + .avatar) {
    margin-left: -0.45em;
    box-shadow: 0 0 0 2px var(--sky);
  }

  @media (hover: hover) {
    nav button:hover {
      background: var(--chip);
    }
  }

  .deck {
    --part: deck;

    position: absolute;
    bottom: calc(38 * var(--u));
    left: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(16 * var(--u));
    translate: -50%;
  }

  .dock {
    display: flex;
    align-items: center;
    gap: calc(10 * var(--u));
    padding: calc(10 * var(--u));
    border-radius: calc(60 * var(--u));
    background: var(--glass);
    backdrop-filter: blur(26px) saturate(1.3);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair),
      0 calc(30 * var(--u)) calc(60 * var(--u)) calc(-24 * var(--u)) var(--shade);
  }

  .start {
    --trigger-room: 0 calc(18 * var(--u));

    display: flex;
    align-items: center;
    gap: calc(4 * var(--u));
    font-size: max(14px, calc(22 * var(--u)));
  }

  .start > :global(:last-child) {
    flex: 1;
  }

  .footnote {
    position: absolute;
    right: calc(64 * var(--u));
    bottom: calc(4 * var(--u));
  }

  :global([data-layout='tall']) {
    h1 {
      margin-top: calc(110 * var(--u));
      font-size: calc(275 * var(--u));
    }

    .mark {
      top: calc(28 * var(--u));
      left: calc(28 * var(--u));
    }

    .corner {
      top: calc(24 * var(--u));
      right: calc(28 * var(--u));
    }

    .deck {
      bottom: calc(76 * var(--u));
      width: calc(684 * var(--u));
    }

    .footnote {
      right: 0;
      bottom: calc(14 * var(--u));
      left: 0;
      text-align: center;
    }

    .dock {
      flex-direction: column;
      align-items: stretch;
      width: 100%;
      padding: calc(14 * var(--u));
      border-radius: calc(58 * var(--u));
    }
  }

  :global([data-layout~='phone']) {
    .mark {
      top: calc(var(--top) + 6 * var(--u));
      left: calc(var(--left) + 15 * var(--u));
      width: calc(45 * var(--u));
    }

    .corner {
      top: var(--top);
      right: var(--right);
      gap: 0;
    }

    .deck {
      bottom: var(--bottom);
    }
  }

  :global([data-layout~='turned']) {
    h1 {
      margin-top: calc(12 * var(--u));
      font-size: calc(233 * var(--u));
    }

    nav button {
      min-height: var(--bar);
      font-size: max(14px, calc(18 * var(--u)));
    }

    .deck {
      gap: calc(10 * var(--u));
    }

    .dock {
      gap: calc(6 * var(--u));
      padding: calc(6 * var(--u));
    }

    .start {
      --trigger-room: 0 calc(8 * var(--u));

      font-size: max(13px, calc(18 * var(--u)));
    }
  }

  :global([data-layout~='upright']) {
    h1 {
      margin-top: calc(var(--top) + 90 * var(--u));
      font-size: calc(179 * var(--u));
      font-weight: 270;
    }

    .veil {
      top: 48%;
      background: linear-gradient(
        transparent,
        color-mix(in srgb, var(--sea) 62%, var(--sky)) 44%,
        var(--sea)
      );
    }

    .deck {
      right: calc(24 * var(--u) + env(safe-area-inset-right));
      bottom: calc(var(--bottom) + 8 * var(--u));
      left: calc(24 * var(--u) + env(safe-area-inset-left));
      align-items: stretch;
      gap: calc(14 * var(--u));
      translate: none;
    }

    .deck > :global(.resume) {
      align-self: center;
    }

    .dock {
      flex-direction: column;
      align-items: stretch;
      gap: 0;
      padding: 0;
      border-radius: 0;
      background: none;
      backdrop-filter: none;
      box-shadow: none;
    }

    p {
      margin: calc(8 * var(--u)) 0 calc(22 * var(--u));
      font-size: max(14px, calc(20 * var(--u)));
      font-weight: 480;
      line-height: 1.3;
      text-align: center;
      color: var(--soft);
    }

    .start {
      --trigger-height: max(50px, calc(78 * var(--u)));
      --trigger-ground: color-mix(in srgb, var(--ink) 9%, transparent);

      gap: calc(12 * var(--u));
      font-size: max(15px, calc(21 * var(--u)));
    }

    .limits {
      margin: 0 calc(10 * var(--u));
    }

    nav {
      margin: 0;
      gap: calc(12 * var(--u));
    }

    nav button {
      flex: auto;
      padding: 0 calc(10 * var(--u));
      min-height: max(44px, calc(65 * var(--u)));
      background: color-mix(in srgb, var(--ink) 9%, transparent);
      font-size: max(15px, calc(21 * var(--u)));
      font-weight: 550;
    }
  }
</style>
