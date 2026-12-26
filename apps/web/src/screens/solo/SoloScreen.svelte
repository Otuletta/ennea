<script lang="ts">
  import { untrack, type Snippet } from 'svelte';

  import { account } from '../../account/account.svelte';
  import { Challenge } from '../../challenge/challenge.svelte';
  import { RacedGame } from '../../challenge/raced-game.svelte';
  import NameForm from '../../components/NameForm.svelte';
  import { DailyGame } from '../../daily/daily-game.svelte';
  import { runKey } from '../../play/keyboard';
  import { Replay } from '../../replay/replay.svelte';
  import { identity } from '../../room/identity.svelte';
  import { Opening } from '../../room/opening.svelte';
  import { OWN_COLOR } from '../../room/teams';
  import { soloCommand } from '../../solo/keyboard';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { challengeText } from '../../text';
  import { transition } from '../../theme/transition';
  import SoloEnding from './SoloEnding.svelte';
  import SoloReview from './SoloReview.svelte';
  import SoloTable from './SoloTable.svelte';

  const LAST_LOOK = 1_700;

  let { game, onward }: { game: SoloGame; onward?: Snippet } = $props();

  const opening = new Opening('challenge');

  let replay = $state.raw<Replay | null>(null);
  let isNaming = $state(false);
  let hasEnded = $state(untrack(() => game.isOver));

  const isOnlyOnce = $derived(game instanceof DailyGame || game instanceof RacedGame);

  $effect(() => {
    if (game.phase !== 'playing') return;
    const timer = setInterval(() => game.tick(), 250);
    return () => clearInterval(timer);
  });

  $effect(() => {
    if (!game.isOver) {
      hasEnded = false;
      return;
    }
    if (hasEnded) return;
    const timer = setTimeout(() => transition('screen', () => (hasEnded = true)), LAST_LOOK);
    return () => clearTimeout(timer);
  });

  $effect(() => () => game.pause());

  function pauseWhenHidden() {
    if (document.hidden) game.pause();
  }

  function openReview() {
    const { progress, stalls } = game.review();
    const track = { id: 0, name: '', color: OWN_COLOR, solves: progress, stalls };
    transition('screen', () => (replay = new Replay(game.board, [track])));
  }

  function closeReview() {
    replay?.stop();
    transition('screen', () => (replay = null));
  }

  function challenge() {
    if (identity.name) void opening.enter(() => Challenge.open(game.save()));
    else transition('screen', () => (isNaming = true));
  }

  function enterName(name: string) {
    account.rename(name);
    transition('screen', () => (isNaming = false));
    challenge();
  }

  function restart(begin: () => void) {
    replay?.stop();
    transition('screen', () => {
      replay = null;
      hasEnded = false;
      begin();
    });
  }

  const playAnother = () => restart(() => game.start(game.view.level));
  const retry = () => restart(() => game.retry());
</script>

<svelte:window
  onkeydown={(event) => !replay && !isNaming && runKey(event, soloCommand(event, game))}
/>
<svelte:document onvisibilitychange={pauseWhenHidden} />

{#if replay}
  <SoloReview
    level={game.view.level}
    {replay}
    onclose={closeReview}
    onagain={isOnlyOnce ? undefined : playAnother}
  />
{:else if isNaming}
  <NameForm title={challengeText.challengeTip} onenter={enterName} />
{:else if hasEnded}
  <SoloEnding
    {game}
    {opening}
    {onward}
    onreview={openReview}
    onchallenge={challenge}
    onagain={playAnother}
    onretry={retry}
  />
{:else}
  <SoloTable {game} />
{/if}
