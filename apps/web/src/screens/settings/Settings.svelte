<script lang="ts">
  import { account } from '../../account/account.svelte';
  import Frame from '../../components/Frame.svelte';
  import NameField from '../../components/NameField.svelte';
  import Picker from '../../components/Picker.svelte';
  import Pill from '../../components/Pill.svelte';
  import Segments from '../../components/Segments.svelte';
  import Side from '../../components/Side.svelte';
  import Switch from '../../components/Switch.svelte';
  import Title from '../../components/Title.svelte';
  import { router } from '../../navigation/router.svelte';
  import { MISTAKE_LIMITS, chosenLimit, startsWithNotes } from '../../solo/preferences.svelte';
  import { text } from '../../text';
  import { language } from '../../text/language.svelte';
  import { theme } from '../../theme/theme.svelte';

  const LANGUAGES = { es: 'Español', en: 'English' };

  const limits = $derived(
    MISTAKE_LIMITS.map((limit) => ({ id: String(limit), title: text.limit(limit) })),
  );

  function chooseLimit(id: string) {
    chosenLimit.current = MISTAKE_LIMITS.find((limit) => String(limit) === id)!;
  }
</script>

<Frame>
  <Title title={text.settings} small />

  <Side>
    <div class="row">
      <span>{text.appearance}</span>
      <Segments
        label={text.appearance}
        options={text.themes}
        value={theme.current}
        onpick={(_, button) => theme.toggle(button.getBoundingClientRect())}
      />
    </div>
    <div class="row">
      <span>{text.language}</span>
      <Segments
        label={text.language}
        options={LANGUAGES}
        value={language.current}
        onpick={(id) => language.choose(id)}
      />
    </div>
    <div class="row">
      <span>{text.mistakeLimit}</span>
      <Picker
        toRight
        label={text.mistakeLimit}
        items={limits}
        value={String(chosenLimit.current)}
        onpick={chooseLimit}
      />
    </div>
    <div class="row">
      <span>{text.startWithNotes}</span>
      <Switch
        bare
        label={text.startWithNotes}
        title={text.autoNotesTip}
        isOn={startsWithNotes.current}
        onchange={(isOn) => (startsWithNotes.current = isOn)}
      />
    </div>
    <div class="row">
      <span>{text.yourName}</span>
      <NameField />
    </div>
  </Side>

  {#snippet actions()}
    {#if account.isOffered}
      <Pill main onclick={() => router.go({ screen: 'account' })}>{text.account}</Pill>
    {/if}
    <Pill onclick={() => router.go({ screen: 'privacy' })}>{text.privacy}</Pill>
  {/snippet}
</Frame>

<style>
  .row {
    --trigger-size: max(16px, calc(30 * var(--u)));

    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: calc(12 * var(--u));
    min-height: max(56px, calc(104 * var(--u)));
  }

  span {
    min-width: 0;
    font-size: max(16px, calc(32 * var(--u)));
    line-height: 1.2;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .row {
    --trigger-size: max(16px, calc(20 * var(--u)));

    min-height: max(56px, calc(80 * var(--u)));

    & span {
      font-size: max(16px, calc(20 * var(--u)));
    }
  }

  :global([data-layout~='turned']) .row {
    --trigger-size: max(16px, calc(19 * var(--u)));

    min-height: max(48px, calc(68 * var(--u)));

    & span {
      font-size: max(15px, calc(19 * var(--u)));
    }
  }
</style>
