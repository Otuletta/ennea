<script lang="ts">
  import { EXERCISES } from '@sudoku/model';

  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import type { LessonGame } from '../../lessons/lesson-game.svelte';
  import { runKey } from '../../play/keyboard';
  import { sessionCommand } from '../../play/session-keyboard';
  import { courseText } from '../../text';
  import SoloTools from '../solo/SoloTools.svelte';
  import LessonNotice from './LessonNotice.svelte';
  import LessonTable from './LessonTable.svelte';

  let { game }: { game: LessonGame } = $props();

  const isTold = $derived(game.verdict !== null || game.hint !== null);
</script>

<svelte:window onkeydown={(event) => runKey(event, sessionCommand(event, game))} />

{#snippet told()}<LessonNotice {game} />{/snippet}

<LessonTable
  play={game}
  title={courseText.name(game.lesson)}
  summary={courseText.summary(game.lesson)}
  task={courseText.task}
  done={game.proven / EXERCISES}
  count={courseText.count(game.proven)}
  notice={isTold ? told : undefined}
>
  {#snippet keys()}<PlayKeypad play={game} />{/snippet}
  {#snippet tools()}<SoloTools {game} />{/snippet}
</LessonTable>
