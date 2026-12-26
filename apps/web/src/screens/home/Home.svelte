<script lang="ts">
  import type { Level } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import Frame from '../../components/Frame.svelte';
  import Pill from '../../components/Pill.svelte';
  import PrivacyLink from '../../components/PrivacyLink.svelte';
  import { friends } from '../../friends/friends.svelte';
  import { router } from '../../navigation/router.svelte';
  import LevelKnot from '../../ropes/LevelKnot.svelte';
  import { discardGame, startGame, unfinishedGame } from '../../solo/current-game.svelte';
  import { chosenLevel } from '../../solo/preferences.svelte';
  import { LEVELS, text } from '../../text';
  import { transition } from '../../theme/transition';
  import LevelPicker from './LevelPicker.svelte';
  import Menu from './Menu.svelte';
  import ResumePill from './ResumePill.svelte';
  import { swipe } from './swipe';

  const ITEMS = Object.keys(LEVELS) as Level[];

  let unfinished = $state.raw(unfinishedGame());
  let isMenuOpen = $state(false);

  function lookAgain() {
    if (document.visibilityState === 'visible') void account.syncProgress();
  }

  function step(by: 1 | -1) {
    if (isMenuOpen) return;
    const next = (ITEMS.indexOf(chosenLevel.current) + by + ITEMS.length) % ITEMS.length;
    chosenLevel.current = ITEMS[next]!;
  }

  function play() {
    startGame(chosenLevel.current);
    router.go({ screen: 'solo' });
  }

  function resume() {
    unfinished?.resume();
    router.go({ screen: 'solo' });
  }

  function discard() {
    discardGame();
    unfinished = null;
  }

  function toggleMenu() {
    transition('screen', () => (isMenuOpen = !isMenuOpen));
  }

  function closeMenu(event: KeyboardEvent) {
    if (event.key === 'Escape' && isMenuOpen) toggleMenu();
  }
</script>

<svelte:window onkeydown={closeMenu} />
<svelte:document onvisibilitychange={lookAgain} />

<div class={['home', { lifted: unfinished && !isMenuOpen }]} {@attach swipe(step)}>
  <Frame
    exit={{
      label: isMenuOpen ? text.closeMenu : text.openMenu,
      act: toggleMenu,
      isOpen: isMenuOpen,
      hasNews: !isMenuOpen && friends.requests > 0,
    }}
  >
    {#snippet picture()}<LevelKnot level={chosenLevel.current} />{/snippet}

    {#if isMenuOpen}
      <Menu />
    {:else}
      <LevelPicker level={chosenLevel.current} onstep={step} onplay={play} />
    {/if}

    {#snippet actions()}
      {#if isMenuOpen}
        <PrivacyLink />
      {:else}
        {#if unfinished}
          <ResumePill game={unfinished} onresume={resume} ondiscard={discard} />
        {/if}
        <Pill main={!unfinished} onclick={play}>{unfinished ? text.newGame : text.play}</Pill>
        <Pill onclick={() => router.go({ screen: 'online' })}>{text.online}</Pill>
      {/if}
    {/snippet}
  </Frame>
</div>

<style>
  .home {
    touch-action: pan-y;
  }

  .lifted {
    --lift: 62;
  }
</style>
