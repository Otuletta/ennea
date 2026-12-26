<script lang="ts">
  import type { Level, Mode, Settings } from '@sudoku/model';

  import { LEVELS, LEVEL_DETAILS, MODES, MODE_DETAILS, powersText, text } from '../text';
  import Picker from './Picker.svelte';
  import Pill from './Pill.svelte';
  import Trigger from './Trigger.svelte';

  interface Props {
    mode: Mode;
    level: Level;
    powers?: boolean;
    details?: Partial<Record<Mode, string>>;
    disabled?: boolean;
    toRight?: boolean;
    onchange: (change: Partial<Settings>) => void;
    onpowers?: () => void;
  }

  let {
    mode,
    level,
    powers,
    details,
    disabled = false,
    toRight = false,
    onchange,
    onpowers,
  }: Props = $props();

  const modes = $derived(
    (Object.keys(MODES) as Mode[]).map((id) => ({
      id,
      title: MODES[id],
      detail: details?.[id] ?? MODE_DETAILS[id],
    })),
  );
  const levels = $derived(
    (Object.keys(LEVELS) as Level[]).map((id) => ({
      id,
      title: LEVELS[id],
      detail: LEVEL_DETAILS[id],
    })),
  );
  const decks = $derived([
    { id: 'on', title: powersText.on, detail: powersText.settingDetail },
    { id: 'off', title: powersText.off, detail: powersText.offDetail },
  ]);
</script>

<div class={['options', { right: toRight }]}>
  <Picker
    label={text.mode}
    items={modes}
    value={mode}
    {disabled}
    {toRight}
    onpick={(mode) => onchange({ mode })}
  />
  <Picker
    label={text.level}
    items={levels}
    value={level}
    {disabled}
    {toRight}
    onpick={(level) => onchange({ level })}
  />
  {#if powers && disabled && onpowers}
    <Trigger
      shown={powersText.on}
      label="{powersText.powers}: {powersText.on}"
      onclick={onpowers}
    />
  {:else if powers !== undefined}
    <Picker
      label={powersText.powers}
      items={decks}
      value={powers ? 'on' : 'off'}
      {disabled}
      {toRight}
      onpick={(id) => onchange({ powers: id === 'on' })}
    >
      {#snippet foot(close)}
        {#if onpowers}
          <div class="about">
            <Pill
              slim
              onclick={() => {
                close();
                onpowers();
              }}
            >
              {powersText.about}
            </Pill>
          </div>
        {/if}
      {/snippet}
    </Picker>
  {/if}
</div>

<style>
  .options {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .right {
    align-items: flex-end;
  }

  .about {
    display: grid;
    margin-top: calc(10 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .options {
    flex-direction: row;
    justify-content: flex-start;
    gap: calc(22 * var(--u));

    &:has(> :global(:nth-child(3))) {
      --trigger-size: max(13px, calc(14.5 * var(--u)));

      gap: calc(4 * var(--u));
      justify-content: space-between;
    }
  }
</style>
