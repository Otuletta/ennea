<script lang="ts">
  import { LESSONS } from '@sudoku/model';

  import Message from '../../components/Message.svelte';
  import Pill from '../../components/Pill.svelte';
  import type { LessonGame } from '../../lessons/lesson-game.svelte';
  import { router } from '../../navigation/router.svelte';
  import { courseText, explain, stageOf } from '../../text';
  import HintMessage from '../solo/HintMessage.svelte';

  let { game }: { game: LessonGame } = $props();

  const stage = $derived(stageOf(game.lesson));
  const isLast = $derived(stage === LESSONS.length);
  const isFinished = $derived(game.verdict === 'proven' && game.isLearnt);
  const outcome = $derived.by(() => {
    switch (game.verdict) {
      case 'missed':
        return courseText.missed;
      case 'strayed':
        return courseText.strayed;
      case 'shown':
        return game.help === 'example' ? courseText.exampleSeen : courseText.hintSeen;
      case 'proven':
        return game.isLearnt ? courseText.learnt(game.lesson) : courseText.proven(game.proven);
      default:
        return null;
    }
  });

  const goBack = () => router.go({ screen: 'course' });
</script>

{#if outcome}
  <Message title={outcome.title} body={outcome.body} delay={200} fills>
    {#if isFinished && isLast}
      <Pill main onclick={goBack}>{courseText.backToPath}</Pill>
    {:else if isFinished}
      <Pill main onclick={() => router.go({ screen: 'lesson', stage: stage + 1 })}>
        {courseText.nextStage}
      </Pill>
      <Pill onclick={goBack}>{courseText.learn}</Pill>
    {:else if game.verdict === 'proven'}
      <Pill main onclick={() => game.next()}>{courseText.onward}</Pill>
    {:else if game.help === 'example'}
      <Pill main onclick={() => game.next()}>{courseText.practice}</Pill>
    {:else}
      <Pill main onclick={() => game.next()}>{courseText.another}</Pill>
      {#if game.verdict !== 'shown'}
        <Pill onclick={() => game.explain()}>{courseText.explain}</Pill>
      {/if}
    {/if}
  </Message>
{:else if game.hint && game.help === 'example'}
  {const advice = $derived(explain(game.hint))}
  <Message title={advice.title} body={advice.body} fills>
    <Pill main onclick={() => game.followHint()}>{advice.action}</Pill>
    <Pill onclick={() => game.next()}>{courseText.skip}</Pill>
  </Message>
{:else if game.hint}
  <HintMessage {game} hint={game.hint} fills />
{/if}
