<script lang="ts">
  import type { Snippet } from 'svelte';

  import Message from '../../components/Message.svelte';
  import type { LessonGame } from '../../lessons/lesson-game.svelte';
  import { courseText } from '../../text/course';
  import { explain } from '../../text/lessons';

  let { game, children }: { game: LessonGame; children?: Snippet } = $props();

  const advice = $derived(game.hint ? explain(game.hint) : null);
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
</script>

{#if advice}
  <Message title={advice.title} body={advice.body} {children} />
{:else if outcome}
  <Message title={outcome.title} body={outcome.body} delay={200} large />
{/if}
