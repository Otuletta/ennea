<script lang="ts">
  import { LESSONS, type Technique } from '@sudoku/model';
  import { untrack } from 'svelte';

  import Frame from '../../components/Frame.svelte';
  import Pill from '../../components/Pill.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { learntLessons } from '../../lessons/learnt.svelte';
  import { router } from '../../navigation/router.svelte';
  import { courseText, rulesText, stageOf } from '../../text';
  import CoursePath from './CoursePath.svelte';

  let lesson = $state<Technique>(untrack(() => learntLessons.next ?? LESSONS[0]!));

  const stage = $derived(stageOf(lesson));
  const isLearnt = $derived(learntLessons.has(lesson));
  const progress = $derived(
    layout.isStacked
      ? courseText.learntOf(learntLessons.count)
      : courseText.progress(learntLessons.count),
  );
</script>

<Frame>
  {#snippet picture()}<CoursePath bind:lesson />{/snippet}

  <div class="course">
    <header>
      <h1>{courseText.learn}</h1>
      <p aria-label={courseText.progress(learntLessons.count)}>{progress}</p>
    </header>
    <section aria-live="polite">
      <h2>{courseText.name(lesson)}</h2>
      <p>{courseText.summary(lesson)}</p>
    </section>
  </div>

  {#snippet actions()}
    {#if learntLessons.isOpen(lesson)}
      <Pill
        main
        aria-label={courseText.open(stage, isLearnt)}
        onclick={() => router.go({ screen: 'lesson', stage })}
      >
        {isLearnt ? courseText.repeat : courseText.start}
      </Pill>
    {:else}
      <Pill disabled>{courseText.locked(stage)}</Pill>
    {/if}
    <Pill onclick={() => router.go({ screen: 'rules' })}>{rulesText.title}</Pill>
  {/snippet}
</Frame>

<style>
  .course {
    width: calc(392 * var(--u));
  }

  h1,
  h2,
  p {
    margin: 0;
  }

  h1 {
    margin-left: calc(-3 * var(--u));
    font-size: calc(88 * var(--u));
    line-height: 1.04;
    letter-spacing: -0.028em;
  }

  header p {
    margin-top: calc(8 * var(--u));
    font-size: max(14px, calc(25 * var(--u)));
    line-height: 1.35;
  }

  section {
    min-height: calc(170 * var(--u));
    margin-top: calc(40 * var(--u));
  }

  h2 {
    font-size: max(18px, calc(38 * var(--u)));
    line-height: 1.15;
    letter-spacing: -0.015em;
    text-wrap: balance;
  }

  section p {
    margin-top: calc(10 * var(--u));
    font-size: max(14px, calc(24 * var(--u)));
    line-height: 1.35;
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .course {
      width: 100%;
    }

    header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
    }

    h1 {
      margin-left: calc(-1 * var(--u));
      font-size: calc(42 * var(--u));
    }

    header p {
      margin: 0;
      font-size: max(15px, calc(19 * var(--u)));
      font-variant-numeric: tabular-nums;
    }

    section {
      min-height: calc(28 * var(--u) + 2.7 * max(14px, calc(17 * var(--u))));
      margin-top: calc(6 * var(--u));
    }

    h2 {
      font-size: max(17px, calc(22 * var(--u)));
      line-height: 1.25;
    }

    section p {
      margin: 0;
      font-size: max(14px, calc(17 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .course {
      width: calc(238 * var(--u));
    }

    h1 {
      margin-left: calc(-1 * var(--u));
      font-size: calc(44 * var(--u));
    }

    header p {
      margin-top: calc(2 * var(--u));
      font-size: max(13px, calc(16 * var(--u)));
    }

    section {
      min-height: calc(112 * var(--u));
      margin-top: calc(14 * var(--u));
    }

    h2 {
      font-size: max(16px, calc(21 * var(--u)));
    }

    section p {
      margin-top: calc(3 * var(--u));
      font-size: max(13px, calc(15.5 * var(--u)));
    }
  }
</style>
