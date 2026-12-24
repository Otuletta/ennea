<script lang="ts">
  import Board from '../../components/Board.svelte';
  import Panel from '../../components/Panel.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import ToolButton from '../../components/ToolButton.svelte';
  import type { Level } from '../../engine';
  import type { Replay } from '../../replay/replay.svelte';
  import { LEVELS, clock, text } from '../../text/es';
  import Moments from '../review/Moments.svelte';
  import Timeline from '../review/Timeline.svelte';

  interface Props {
    level: Level;
    replay: Replay;
    onclose: () => void;
    onagain: () => void;
  }

  let { level, replay, onclose, onagain }: Props = $props();
</script>

<Scene>
  {#snippet panel()}
    <Panel hero={clock(Math.floor(replay.at / 1000))}>
      {#snippet label()}{LEVELS[level]}{/snippet}
      <Moments {replay} />
    </Panel>
  {/snippet}
  {#snippet slab()}<Board play={replay} />{/snippet}
  {#snippet deck()}<Timeline {replay} />{/snippet}
  {#snippet side()}
    <ToolButton icon="replay" label={text.playAnother} onclick={onagain} />
  {/snippet}
  {#snippet corner()}
    <RoundButton icon="close" label={text.leaveReview} onclick={onclose} />
    <ThemeButton />
  {/snippet}
</Scene>
