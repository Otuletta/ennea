<script lang="ts">
  import { LESSONS, type Technique } from '@sudoku/model';
  import { untrack } from 'svelte';

  import AccountButton from '../../components/AccountButton.svelte';
  import Actions from '../../components/Actions.svelte';
  import Logo from '../../components/Logo.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { learntLessons } from '../../lessons/learnt.svelte';
  import { router } from '../../navigation/router.svelte';
  import { courseText, stageOf } from '../../text/course';
  import { text } from '../../text/es';
  import CoursePath from './CoursePath.svelte';
  import StageCard from './StageCard.svelte';

  let lesson = $state<Technique>(untrack(() => learntLessons.next ?? LESSONS[0]!));

  const stage = $derived(stageOf(lesson));
  const isLearnt = $derived(learntLessons.has(lesson));
</script>

<Scene fluid>
  {#snippet mark()}<Logo />{/snippet}

  {#snippet panel()}
    <Panel hero={courseText.title} heroRole="heading" size="large">
      <div>{courseText.progress(learntLessons.count)} {courseText.howItWorks}</div>
    </Panel>
  {/snippet}

  {#snippet slab()}<CoursePath bind:lesson />{/snippet}

  {#snippet deck()}
    <Actions>
      {#if learntLessons.isOpen(lesson)}
        <Pill large main onclick={() => router.go({ screen: 'lesson', stage })}>
          {isLearnt ? courseText.repeat(stage) : courseText.start(stage)}
        </Pill>
      {:else}
        <Pill large disabled>{courseText.locked(stage)}</Pill>
      {/if}
    </Actions>
  {/snippet}

  {#snippet side()}<StageCard {lesson} />{/snippet}

  {#snippet corner()}
    <RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
    <AccountButton />
    <ThemeButton />
  {/snippet}
</Scene>
