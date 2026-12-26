<script lang="ts">
  import ModeChoices from '../../components/ModeChoices.svelte';
  import Options from '../../components/Options.svelte';
  import Sheet from '../../components/Sheet.svelte';
  import Switch from '../../components/Switch.svelte';
  import type { Room } from '../../room/room.svelte';
  import { LEVELS, text } from '../../text/es';
  import { powersText } from '../../text/powers';

  let { room, onclose }: { room: Room; onclose: () => void } = $props();
</script>

<Sheet title={text.modeAndLevel} wide {onclose}>
  {#snippet aside()}
    <Switch
      label={powersText.powers}
      title={powersText.settingDetail}
      isOn={room.settings.powers}
      onchange={(powers) => room.configure({ powers })}
    />
  {/snippet}
  <div class="setup">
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

  :global([data-layout~='turned']) {
    .setup {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: calc(20 * var(--u));
    }

    .modes {
      height: min(calc(100dvh - 48px - 40 * var(--u)), calc(504 * var(--u)));
    }

    .levels {
      align-self: center;
      padding: 0 calc(22 * var(--u)) 0 0;
    }
  }
</style>
