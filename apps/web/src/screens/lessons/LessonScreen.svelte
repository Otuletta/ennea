<script lang="ts">
  import { LESSONS } from '@sudoku/model';
  import { untrack } from 'svelte';

  import { learntLessons } from '../../lessons/learnt.svelte';
  import { LessonGame } from '../../lessons/lesson-game.svelte';
  import { router } from '../../navigation/router.svelte';
  import Exercise from './Exercise.svelte';

  let { stage }: { stage: number } = $props();

  const lesson = untrack(() => LESSONS[stage - 1]);
  const game = lesson && learntLessons.isOpen(lesson) ? new LessonGame(lesson) : null;

  $effect(() => {
    if (!game) router.replace({ screen: 'course' });
  });
</script>

{#if game}<Exercise {game} />{/if}
