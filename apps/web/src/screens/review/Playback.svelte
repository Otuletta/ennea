<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import Pill from '../../components/Pill.svelte';
  import type { Replay } from '../../replay/replay.svelte';
  import { text } from '../../text';

  let { replay }: { replay: Replay } = $props();
</script>

<div class="playback">
  <Pill
    main
    aria-label={replay.running ? text.pauseReplay : text.playReplay}
    onclick={() => replay.toggle()}
  >
    <Icon name={replay.running ? 'pause' : 'play'} size={26} />
    {replay.running ? text.pauseReplay : text.watch}
  </Pill>
  <Pill
    aria-label={text.speed(replay.speed)}
    title={text.speed(replay.speed)}
    onclick={() => replay.changeSpeed()}
  >
    ×{replay.speed}
  </Pill>
</div>

<style>
  .playback {
    display: flex;
    gap: calc(12 * var(--u));
  }

  .playback > :global(button) {
    flex: 1 1 0;
    min-width: 0;
    padding: 0 calc(10 * var(--u));
  }

  .playback > :global(.main) {
    flex-grow: 1.6;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .playback {
    gap: calc(8 * var(--u));

    & > :global(button) {
      height: max(44px, calc(56 * var(--u)));
    }
  }
</style>
