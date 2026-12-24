<script lang="ts">
  import ModeChoices from '../../components/ModeChoices.svelte';
  import Options from '../../components/Options.svelte';
  import Sheet from '../../components/Sheet.svelte';
  import type { Room } from '../../room/room.svelte';
  import { LEVELS, text } from '../../text/es';

  let { room, onclose }: { room: Room; onclose: () => void } = $props();
</script>

<Sheet title={text.modeAndLevel} {onclose}>
  <div class="modes">
    <ModeChoices first={room.settings.mode} onpick={(mode) => room.configure({ mode })} />
  </div>
  <div class="levels">
    <Options
      label={text.level}
      options={LEVELS}
      value={room.settings.level}
      onpick={(level) => room.configure({ level })}
    />
  </div>
</Sheet>

<style>
  .modes {
    position: relative;
    height: min(calc(504 * var(--u)), 66dvh);
    container-type: size;
  }

  .levels {
    padding: calc(8 * var(--u)) calc(7 * var(--u)) 0;
  }

  :global([data-layout~='turned']) .modes {
    height: 60dvh;
  }
</style>
