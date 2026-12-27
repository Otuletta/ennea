<script lang="ts">
  import { EXERCISES } from '@sudoku/model';

  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import Status from '../../components/Status.svelte';
  import { layout } from '../../layout/layout.svelte';
  import type { LessonGame } from '../../lessons/lesson-game.svelte';
  import { runKey } from '../../play/keyboard';
  import { sessionCommand } from '../../play/session-keyboard';
  import { courseText, stageOf } from '../../text';
  import SoloTools from '../solo/SoloTools.svelte';
  import LessonNotice from './LessonNotice.svelte';
  import LessonTable from './LessonTable.svelte';
  import Task from './Task.svelte';

  let { game }: { game: LessonGame } = $props();

  const isTold = $derived(game.verdict !== null || game.hint !== null);
</script>

<svelte:window onkeydown={(event) => runKey(event, sessionCommand(event, game))} />

{#snippet told()}<LessonNotice {game} />{/snippet}

{#snippet task()}
  {#if !isTold}<Task body="{courseText.summary(game.lesson)} {courseText.task}" />{/if}
{/snippet}

<LessonTable
  play={game}
  title={courseText.name(game.lesson)}
  detail={courseText.stage(stageOf(game.lesson))}
  {task}
  notice={isTold ? told : undefined}
>
  {#snippet progress()}
    <div class="dots" role="img" aria-label={courseText.soFar(game.proven)}>
      {#each { length: EXERCISES }, index (index)}
        <i class={{ done: index < game.proven }}></i>
      {/each}
    </div>
  {/snippet}
  {#snippet status()}
    {#if !layout.isStacked}<Status>{courseText.soFar(game.proven)}</Status>{/if}
  {/snippet}
  {#snippet keys()}<PlayKeypad play={game} />{/snippet}
  {#snippet tools()}<SoloTools {game} />{/snippet}
</LessonTable>

<style>
  .dots {
    display: flex;
    gap: calc(14 * var(--u));
    padding: calc(4 * var(--u)) 0;
  }

  i {
    width: calc(18 * var(--u));
    height: calc(18 * var(--u));
    border-radius: 50%;
    background: var(--rule);
    transition:
      background-color 0.3s ease,
      scale 0.45s var(--bounce);
  }

  .done {
    background: var(--accent);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .dots {
    gap: calc(9 * var(--u));

    & i {
      width: calc(13 * var(--u));
      height: calc(13 * var(--u));
    }
  }
</style>
