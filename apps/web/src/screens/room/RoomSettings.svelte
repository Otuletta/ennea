<script lang="ts">
  import type { Level, Mode } from '@sudoku/model';

  import Icon from '../../components/Icon.svelte';
  import Picker from '../../components/Picker.svelte';
  import Switch from '../../components/Switch.svelte';
  import type { Room } from '../../room/room.svelte';
  import { LEVELS, LEVEL_DETAILS, MODES, MODE_DETAILS, powersText, text } from '../../text';

  let { room, onpowers }: { room: Room; onpowers: () => void } = $props();

  const { mode, level, powers } = $derived(room.settings);
  const isLocked = $derived(!room.isHost);
  const modes = $derived(
    (Object.keys(MODES) as Mode[]).map((id) => ({
      id,
      title: MODES[id],
      detail: detailOf(id),
    })),
  );
  const levels = $derived(
    (Object.keys(LEVELS) as Level[]).map((id) => ({
      id,
      title: LEVELS[id],
      detail: LEVEL_DETAILS[id],
    })),
  );

  function detailOf(id: Mode): string {
    return id === 'duel' && room.players.length > 2 ? text.duelInTeams : MODE_DETAILS[id];
  }
</script>

<div class="settings">
  <div class="row">
    <span class="label" aria-hidden="true">{text.mode}</span>
    <Picker
      label={text.mode}
      items={modes}
      value={mode}
      disabled={isLocked}
      onpick={(mode) => room.configure({ mode })}
    />
  </div>
  <div class="row">
    <span class="label" aria-hidden="true">{text.level}</span>
    <Picker
      label={text.level}
      items={levels}
      value={level}
      disabled={isLocked}
      onpick={(level) => room.configure({ level })}
    />
  </div>
  <div class="row">
    <button class="label about" aria-label={powersText.about} onclick={onpowers}>
      {powersText.powers}<Icon name="info" size={22} />
    </button>
    <Switch
      bare
      label={powersText.powers}
      title={powers ? powersText.settingDetail : powersText.offDetail}
      isOn={powers}
      disabled={isLocked}
      onchange={(powers) => room.configure({ powers })}
    />
  </div>
</div>
<p>
  {detailOf(mode)}{#if room.canPair}{' '}{text.pairAdvice}{/if}
</p>

<style>
  .settings {
    --trigger-size: max(18px, calc(32 * var(--u)));
  }

  .row {
    position: relative;
    display: flex;
    align-items: center;
    height: max(48px, calc(72 * var(--u)));
    border-bottom: 1px solid var(--rule);
  }

  .row:last-child {
    justify-content: space-between;
    border: 0;
  }

  .label {
    flex: none;
    width: calc(130 * var(--u));
    color: var(--soft);
    font-size: max(15px, calc(21 * var(--u)));
  }

  .about {
    display: flex;
    align-items: center;
    gap: 0.4em;
    width: auto;
    height: 100%;
    padding-right: calc(12 * var(--u));
  }

  .row > :global(.dropdown) {
    flex: 1;
  }

  .row > :global(.dropdown > button) {
    justify-content: space-between;
    width: 100%;
    height: max(46px, calc(70 * var(--u)));
  }

  .row > :global(.dropdown > button > svg) {
    color: var(--soft);
  }

  p {
    min-height: 2.7em;
    margin: calc(12 * var(--u)) 0 0;
    color: var(--soft);
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.35;
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .settings {
      --trigger-size: max(16px, calc(19 * var(--u)));
    }

    .row {
      height: max(44px, calc(50 * var(--u)));
      padding: 0 calc(4 * var(--u));
    }

    .label {
      width: auto;
      font-size: max(14px, calc(17 * var(--u)));
    }

    .row > :global(.dropdown > button) {
      justify-content: flex-end;
      height: max(43px, calc(49 * var(--u)));
      min-height: 0;
    }

    p {
      min-height: 2.6em;
      margin: calc(6 * var(--u)) 0 0;
      padding: 0 calc(4 * var(--u));
      font-size: max(13px, calc(15.5 * var(--u)));
      line-height: 1.3;
    }
  }

  :global([data-layout~='turned']) {
    .row {
      height: max(40px, calc(44 * var(--u)));
    }

    .row > :global(.dropdown > button) {
      height: max(40px, calc(43 * var(--u)));
    }
  }
</style>
