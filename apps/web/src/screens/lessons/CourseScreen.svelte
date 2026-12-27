<script lang="ts">
  import { LESSONS, type Technique } from '@sudoku/model';
  import { untrack } from 'svelte';

  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { learntLessons } from '../../lessons/learnt.svelte';
  import { router } from '../../navigation/router.svelte';
  import { courseText, rulesText, stageOf } from '../../text';
  import CoursePath from './CoursePath.svelte';

  let lesson = $state<Technique>(untrack(() => learntLessons.next ?? LESSONS[0]!));

  const stage = $derived(stageOf(lesson));
  const isLearnt = $derived(learntLessons.has(lesson));
  const isOpen = $derived(learntLessons.isOpen(lesson));
</script>

{#snippet about()}
  <section class="lead" aria-live="polite">
    <h2>{courseText.name(lesson)}</h2>
    <p>{isOpen ? courseText.summary(lesson) : courseText.locked(stage)}</p>
  </section>
{/snippet}

<Page title={courseText.learn} detail={courseText.progress(learntLessons.count)} isColumn isSplit>
  <CoursePath bind:lesson />
  {#if layout.isStacked}{@render about()}{/if}

  {#snippet actions()}
    {#if !layout.isStacked}{@render about()}{/if}
    <Pill icon="info" onclick={() => router.go({ screen: 'rules' })}>{rulesText.title}</Pill>
    <Pill
      main
      icon="playing"
      disabled={!isOpen}
      aria-label={isOpen ? courseText.open(stage, isLearnt) : courseText.locked(stage)}
      onclick={() => router.go({ screen: 'lesson', stage })}
    >
      {isLearnt ? courseText.repeat : courseText.start}
    </Pill>
  {/snippet}
</Page>

<style>
  h2,
  p {
    margin: 0;
  }

  section {
    width: calc(400 * var(--u));
  }

  h2 {
    font-size: max(18px, calc(38 * var(--u)));
    font-weight: 450;
    line-height: 1.15;
    letter-spacing: -0.025em;
    text-wrap: balance;
  }

  p {
    margin-top: calc(12 * var(--u));
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    section {
      width: auto;
      min-height: calc(max(18px, 23 * var(--u)) * 1.25 + 2.8 * max(14.5px, 17 * var(--u)));
      padding: 0 calc(2 * var(--u));
    }

    h2 {
      font-size: max(18px, calc(23 * var(--u)));
      line-height: 1.25;
      letter-spacing: -0.015em;
    }

    p {
      margin: 0;
      font-size: max(14.5px, calc(17 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    section {
      width: calc(330 * var(--u));
    }

    h2 {
      font-size: max(16px, calc(22 * var(--u)));
    }

    p {
      margin-top: calc(4 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
      line-height: 1.3;
    }
  }
</style>
