<script lang="ts">
  import Actions from '../../components/Actions.svelte';
  import Board from '../../components/Board.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import Sparks from '../../components/Sparks.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import ToolButton from '../../components/ToolButton.svelte';
  import type { Level } from '../../engine';
  import { layout } from '../../layout/layout.svelte';
  import type { Replay } from '../../replay/replay.svelte';
  import { LEVELS, clock, text } from '../../text/es';
  import Moments from '../review/Moments.svelte';
  import Stuck from '../review/Stuck.svelte';
  import Timeline from '../review/Timeline.svelte';

  const ROOM = 290;
  const LESSON_ROOM = 340;

  interface Props {
    level: Level;
    replay: Replay;
    onclose: () => void;
    onagain?: () => void;
  }

  let { level, replay, onclose, onagain }: Props = $props();
</script>

<Scene under={replay.stall ? LESSON_ROOM : ROOM}>
  {#snippet panel()}
    <Panel hero={clock(Math.floor(replay.at / 1000))} raised>
      {#snippet label()}{LEVELS[level]}{/snippet}
      {#if !layout.isPhone}<Moments {replay} />{/if}
      {#snippet beside()}
        {#if layout.isPhone && replay.stall}<Stuck stall={replay.stall} />{/if}
      {/snippet}
    </Panel>
  {/snippet}
  {#snippet slab()}
    <Board play={replay}>
      {#snippet layer()}<Sparks sparks={replay.sparks} />{/snippet}
    </Board>
  {/snippet}
  {#snippet deck()}
    {#if layout.isTurned}<div class="companion"><Moments {replay} /></div>{/if}
    {#if !layout.isPhone}
      <Timeline {replay} />
    {:else if replay.stall}
      <Actions><Pill large onclick={() => replay.close()}>{text.close}</Pill></Actions>
    {:else}
      <Actions>
        <Pill large main onclick={onagain ?? onclose}>
          {onagain ? text.playAnother : text.back}
        </Pill>
      </Actions>
    {/if}
  {/snippet}
  {#snippet side()}
    {#if layout.isPhone}
      <div class="review">
        <Timeline {replay} />
        {#if !layout.isTurned}<Moments {replay} />{/if}
      </div>
    {:else if onagain}
      <ToolButton icon="replay" label={text.playAnother} onclick={onagain} />
    {/if}
  {/snippet}
  {#snippet corner()}
    <RoundButton icon="close" label={text.leaveReview} onclick={onclose} />
    <ThemeButton />
  {/snippet}
</Scene>

<style>
  .review {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-self: start;
    gap: calc(16 * var(--u));
  }

  :global([data-layout~='turned']) .review {
    align-self: end;
  }
</style>
