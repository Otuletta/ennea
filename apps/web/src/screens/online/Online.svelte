<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  import AccountButton from '../../components/AccountButton.svelte';
  import Actions from '../../components/Actions.svelte';
  import CodeKeys from '../../components/CodeKeys.svelte';
  import Logo from '../../components/Logo.svelte';
  import ModeChoices from '../../components/ModeChoices.svelte';
  import NameField from '../../components/NameField.svelte';
  import Options from '../../components/Options.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { CodeEntry } from '../../components/code-entry.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { createRoom } from '../../room/api';
  import { Opening } from '../../room/opening.svelte';
  import { search } from '../../room/search.svelte';
  import { LEVELS, text } from '../../text/es';
  import WaysIn from './WaysIn.svelte';

  let { isSearching }: { isSearching: boolean } = $props();

  const entry = new CodeEntry(CODE_LENGTH, (code) => router.go({ screen: 'room', code }));
  const opening = new Opening();

  const isTypingCode = $derived(layout.isPhone && !isSearching && entry.isOpen);
  const advice = $derived(isSearching ? text.chooseSearch : text.onlineAdvice);

  function goBack(event: KeyboardEvent) {
    if (event.key === 'Escape' && isSearching) router.go({ screen: 'online' });
  }
</script>

<svelte:window onkeydown={goBack} />

<Scene fluid>
  {#snippet mark()}<Logo />{/snippet}

  {#snippet panel()}
    <Panel hero={text.online} size="large">
      <div role={opening.hasFailed ? 'alert' : undefined}>
        {opening.hasFailed ? text.notOpened : advice}
      </div>
      {#snippet beside()}<NameField />{/snippet}
    </Panel>
  {/snippet}

  {#snippet slab()}
    {#if isSearching}
      <ModeChoices onpick={(mode) => opening.enter(() => search.start(mode))} />
    {:else}
      <WaysIn
        {entry}
        onsearch={() => router.go({ screen: 'search' })}
        oncreate={() => opening.enter(createRoom)}
      />
    {/if}
  {/snippet}

  {#snippet deck()}
    {#if isSearching}
      <Actions>
        <Pill large onclick={() => router.go({ screen: 'online' })}>{text.back}</Pill>
      </Actions>
    {:else if isTypingCode}
      <Actions>
        <Pill large onclick={() => entry.close()}>{text.back}</Pill>
        <Pill large disabled={entry.code === ''} onclick={() => entry.erase()}>{text.erase}</Pill>
      </Actions>
    {/if}
  {/snippet}

  {#snippet side()}
    {#if isSearching}
      <Options
        label={text.level}
        options={LEVELS}
        value={search.level}
        onpick={(level) => (search.level = level)}
      />
    {:else if isTypingCode}
      <CodeKeys onpress={(digit) => entry.type(digit)} />
    {/if}
  {/snippet}

  {#snippet corner()}
    <RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
    <AccountButton />
    <ThemeButton />
  {/snippet}
</Scene>
