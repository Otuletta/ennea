<script lang="ts">
  import { LESSONS } from '@sudoku/model';

  import Actions from '../../components/Actions.svelte';
  import Pill from '../../components/Pill.svelte';
  import type { LessonGame } from '../../lessons/lesson-game.svelte';
  import { router } from '../../navigation/router.svelte';
  import { courseText, stageOf } from '../../text/course';

  let { game }: { game: LessonGame } = $props();

  const stage = $derived(stageOf(game.lesson));
  const isLast = $derived(stage === LESSONS.length);
</script>

<Actions delay={300}>
  {#if game.verdict === 'missed' || game.verdict === 'strayed'}
    <Pill large onclick={() => game.explain()}>{courseText.explain}</Pill>
    <Pill large main onclick={() => game.next()}>{courseText.another}</Pill>
  {:else if game.verdict === 'proven' && game.isLearnt}
    <Pill large main={isLast} onclick={() => router.go({ screen: 'course' })}>
      {courseText.title}
    </Pill>
    {#if !isLast}
      <Pill large main onclick={() => router.go({ screen: 'lesson', stage: stage + 1 })}>
        {courseText.nextStage}
      </Pill>
    {/if}
  {:else}
    <Pill large main onclick={() => game.next()}>
      {#if game.verdict === 'proven'}
        {courseText.onward}
      {:else if game.help === 'example'}
        {courseText.practice}
      {:else}
        {courseText.another}
      {/if}
    </Pill>
  {/if}
</Actions>
