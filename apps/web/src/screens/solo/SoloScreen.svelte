<script lang="ts">
  import { untrack, type Snippet } from 'svelte';

  import { account } from '../../account/account.svelte';
  import { Challenge } from '../../challenge/challenge.svelte';
  import NameForm from '../../components/NameForm.svelte';
  import { runKey } from '../../play/keyboard';
  import { Replay } from '../../replay/replay.svelte';
  import { identity } from '../../room/identity.svelte';
  import { Opening } from '../../room/opening.svelte';
  import { OWN_COLOR } from '../../room/teams';
  import { soloCommand } from '../../solo/keyboard';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { sound } from '../../sound/sound.svelte';
  import { challengeText } from '../../text';
  import { transition } from '../../theme/transition';
  import SoloEnding from './SoloEnding.svelte';
  import SoloReview from './SoloReview.svelte';
  import SoloTable from './SoloTable.svelte';

  const LAST_LOOK = 1_700;

  interface Props {
    game: SoloGame;
    onward?: Snippet;
    onleavereview?: () => void;
  }

  let { game, onward, onleavereview }: Props = $props();

  const opening = new Opening('challenge');

  let replay = $state.raw(untrack(() => (onleavereview ? replayOf(game) : null)));
  let isNaming = $state(false);
  let hasEnded = $state(untrack(() => game.isOver));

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

  $effect(() => {
    if (game.phase === 'playing' && !replay && !isNaming)
      return sound.accompany(() => game.progress);
  });

  $effect(() => () => game.pause());

  function pauseWhenHidden() {
    if (document.hidden) game.pause();
  }

  function replayOf(played: SoloGame): Replay | null {
    const { progress, stalls } = played.review();
    const track = { id: 0, name: '', color: OWN_COLOR, solves: progress, stalls };
    return new Replay(played.board, [track]);
  }

  function openReview() {
    transition('screen', () => (replay = replayOf(game)));
  }

  function closeReview() {
    replay?.stop();
    if (onleavereview) return onleavereview();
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
  <SoloReview level={game.view.level} {replay} onclose={closeReview} />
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
