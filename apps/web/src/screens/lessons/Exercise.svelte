<script lang="ts">
  import { EXERCISES } from '@sudoku/model';

  import EraseKey from '../../components/EraseKey.svelte';
  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import { layout } from '../../layout/layout.svelte';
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
  loose={game.proven / EXERCISES}
  count={courseText.count(game.proven)}
  notice={isTold ? told : undefined}
>
  {#snippet low()}
    <SoloTools {game} />
    <PlayKeypad play={game}>
      {#snippet last()}{#if layout.isStacked}<EraseKey {game} />{/if}{/snippet}
    </PlayKeypad>
  {/snippet}
</LessonTable>
