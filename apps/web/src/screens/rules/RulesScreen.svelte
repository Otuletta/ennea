<script lang="ts">
  import Figures from '../../components/Figures.svelte';
  import type { Figure } from '../../components/lineup';
  import Message from '../../components/Message.svelte';
  import Pill from '../../components/Pill.svelte';
  import PlayKeypad from '../../components/PlayKeypad.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { RULES_STEPS, RulesGame } from '../../lessons/rules-game.svelte';
  import { router } from '../../navigation/router.svelte';
  import { hasKeyboard, runKey } from '../../play/keyboard';
  import { sessionCommand } from '../../play/session-keyboard';
  import { playLevel } from '../../solo/current-game.svelte';
  import { chosenLimit } from '../../solo/preferences.svelte';
  import { courseText, rulesText, text } from '../../text';
  import LessonTable from '../lessons/LessonTable.svelte';
  import Task from '../lessons/Task.svelte';
  import KeyList from './KeyList.svelte';

  const game = new RulesGame();

  const steps = $derived(
    hasKeyboard && !layout.isPhone ? RULES_STEPS : RULES_STEPS.filter((step) => step !== 'keys'),
  );
  const index = $derived(steps.indexOf(game.step));
  const isLast = $derived(index === steps.length - 1);
  const isWide = $derived(layout.name === 'wide');
  const isTrying = $derived(game.step === 'try');
  const lineup = $derived(
    steps.map((_, at): Figure => {
      const glyph = String(at + 1);
      if (at === index) return { glyph, ink: 'sand', scale: 1.25 };
      return at < index ? { glyph, ink: 'navy' } : { glyph, look: 'faint' };
    }),
  );
  const advice = $derived.by(() => {
    switch (game.step) {
      case 'try':
        return {
          title: rulesText.tryIt,
          body: (game.hasMissed ? rulesText.missed : rulesText.task)(game.house.kind),
        };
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
  {#key game.step}
    <Message {...advice} content={game.step === 'keys' ? list : undefined} fills>
      {#if isLast}
        <Pill icon="learn" onclick={() => router.go({ screen: 'course' })}>
          {courseText.learn}
        </Pill>
        <Pill main icon="playing" onclick={play}>{text.play}</Pill>
      {:else}
        {#if index > 0}
          <Pill icon="back" onclick={() => game.show(steps[index - 1]!)}>{text.back}</Pill>
        {/if}
        {#if isTrying}
          <Pill icon="forward" onclick={() => game.show(steps[index + 1]!)}>{rulesText.skip}</Pill>
        {:else}
          <Pill main onclick={() => game.show(steps[index + 1]!)}>{courseText.onward}</Pill>
        {/if}
      {/if}
    </Message>
  {/key}
{/snippet}

{#snippet list()}<KeyList />{/snippet}

{#snippet task()}
  {#if isTrying}<Task {...advice} />{/if}
{/snippet}

<LessonTable
  play={game}
  title={rulesText.title}
  task={isWide ? undefined : task}
  notice={isTrying && !isWide ? undefined : told}
>
  {#snippet progress()}
    <Figures
      figures={lineup}
      size={isWide ? 40 : 24}
      gap={45}
      label={rulesText.step(index + 1, steps.length)}
    />
  {/snippet}
  {#snippet keys()}<PlayKeypad play={game} />{/snippet}
</LessonTable>
