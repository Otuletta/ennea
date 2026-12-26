<script lang="ts">
  import Actions from '../../components/Actions.svelte';
  import Board from '../../components/Board.svelte';
  import Dock from '../../components/Dock.svelte';
  import Panel from '../../components/Panel.svelte';
  import PanelLink from '../../components/PanelLink.svelte';
  import Pill from '../../components/Pill.svelte';
  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { dissolve, land } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import type { LessonGame } from '../../lessons/lesson-game.svelte';
  import { router } from '../../navigation/router.svelte';
  import { runKey } from '../../play/keyboard';
  import { sessionCommand } from '../../play/session-keyboard';
  import { courseText } from '../../text/course';
  import { text } from '../../text/es';
  import HintPills from '../solo/HintPills.svelte';
  import SoloTools from '../solo/SoloTools.svelte';
  import LessonActions from './LessonActions.svelte';
  import LessonNotice from './LessonNotice.svelte';

  const ROOM = { play: 212, ending: 250, hint: 300 };

  let { game }: { game: LessonGame } = $props();

  const moment = $derived(game.verdict ? 'ending' : game.hint ? 'hint' : 'play');
</script>

<svelte:window onkeydown={(event) => runKey(event, sessionCommand(event, game))} />

{#snippet pills(large: boolean)}
  {#if game.hint && game.help === 'example'}
    <HintPills {game} hint={game.hint} {large}>
      <Pill {large} onclick={() => game.next()}>{courseText.skip}</Pill>
    </HintPills>
  {:else if game.hint}
    <HintPills {game} hint={game.hint} {large} />
  {/if}
{/snippet}

<Scene under={ROOM[moment]}>
  {#snippet panel()}
    <Panel hero={game.help === 'example' ? courseText.example : courseText.count(game.proven)}>
      {#snippet label()}
        <PanelLink
          icon="learn"
          tip={courseText.title}
          label={courseText.name(game.lesson)}
          onclick={() => router.go({ screen: 'course' })}
        />
      {/snippet}

      {#if !layout.isPhone}
        {#if moment === 'play'}
          {courseText.summary(game.lesson)} {courseText.task}
        {:else}
          <LessonNotice {game}>
            {#if game.hint}{@render pills(false)}{/if}
          </LessonNotice>
        {/if}
      {/if}

      {#snippet beside()}
        {#if layout.isPhone && moment === 'play'}
          <p>{courseText.summary(game.lesson)} {courseText.task}</p>
        {/if}
      {/snippet}
    </Panel>
  {/snippet}

  {#snippet slab()}<Board play={game} />{/snippet}

  {#snippet deck()}
    {#if game.verdict}
      <LessonActions {game} />
    {:else if !layout.isPhone}
      <div in:land out:dissolve><Dock play={game} /></div>
    {:else if game.hint}
      <Actions>{@render pills(true)}</Actions>
    {:else}
      <PlayKeypad play={game} />
    {/if}
  {/snippet}

  {#snippet side()}
    {#if layout.isPhone && moment !== 'play'}
      <div role="status"><LessonNotice {game} /></div>
    {:else}
      <SoloTools {game} />
    {/if}
  {/snippet}

  {#snippet corner()}
    <RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
    <ThemeButton />
  {/snippet}
</Scene>

<style>
  p {
    margin: 0;
  }

  @media (max-height: 380px) {
    :global([data-layout~='turned']) p {
      display: none;
    }
  }
</style>
