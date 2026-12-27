<script lang="ts">
  import Message from '../../components/Message.svelte';
  import Pill from '../../components/Pill.svelte';
  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import ToolButton from '../../components/ToolButton.svelte';
  import Tools from '../../components/Tools.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { RULES_STEPS, RulesGame } from '../../lessons/rules-game.svelte';
  import { router } from '../../navigation/router.svelte';
  import { SHORTCUTS, hasKeyboard, runKey } from '../../play/keyboard';
  import { sessionCommand } from '../../play/session-keyboard';
  import { playLevel } from '../../solo/current-game.svelte';
  import { chosenLimit } from '../../solo/preferences.svelte';
  import { courseText, rulesText, text } from '../../text';
  import LessonTable from '../lessons/LessonTable.svelte';
  import KeyList from './KeyList.svelte';

  const game = new RulesGame();

  const steps = $derived(
    hasKeyboard && !layout.isPhone ? RULES_STEPS : RULES_STEPS.filter((step) => step !== 'keys'),
  );
  const index = $derived(steps.indexOf(game.step));
  const isLast = $derived(index === steps.length - 1);
  const notice = $derived.by(() => {
    switch (game.step) {
      case 'try':
        return null;
      case 'help':
        return rulesText.help(chosenLimit.current);
      default:
        return rulesText.steps[game.step];
    }
  });

  $effect(() => {
    if (index < 0) game.show('end');
  });

  function play() {
    playLevel('beginner');
    router.go({ screen: 'solo' });
  }
</script>

<svelte:window onkeydown={(event) => runKey(event, sessionCommand(event, game))} />

{#snippet told()}
  {#if notice}
    {#key game.step}
      <Message {...notice} content={game.step === 'keys' ? list : undefined}>
        {#if isLast}
          <Pill main onclick={play}>{text.play}</Pill>
          <Pill onclick={() => router.go({ screen: 'course' })}>{courseText.learn}</Pill>
        {:else}
          <Pill main onclick={() => game.show(steps[index + 1]!)}>{courseText.onward}</Pill>
          {#if index > 0}
            <Pill onclick={() => game.show(steps[index - 1]!)}>{text.back}</Pill>
          {/if}
        {/if}
      </Message>
    {/key}
  {/if}
{/snippet}

{#snippet list()}<KeyList />{/snippet}

<LessonTable
  play={game}
  title={rulesText.tryIt}
  task={game.hasMissed ? rulesText.missed(game.house.kind) : rulesText.task(game.house.kind)}
  done={index / (steps.length - 1)}
  count="{index + 1}/{steps.length}"
  label={rulesText.step(index + 1, steps.length)}
  notice={notice ? told : undefined}
>
  {#snippet keys()}
    <PlayKeypad play={game} />
  {/snippet}
  {#snippet tools()}
    <Tools>
      <ToolButton
        icon="erase"
        shortcut={SHORTCUTS.erase}
        label={text.erase}
        disabled={game.phase !== 'playing' || !game.canErase}
        onclick={() => game.erase()}
      />
    </Tools>
  {/snippet}
</LessonTable>
