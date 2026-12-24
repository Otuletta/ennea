<script lang="ts">
  import { account } from '../../account/account.svelte';
  import Actions from '../../components/Actions.svelte';
  import NameField from '../../components/NameField.svelte';
  import Logo from '../../components/Logo.svelte';
  import Options from '../../components/Options.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import Switch from '../../components/Switch.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { search } from '../../room/search.svelte';
  import { unfinishedGame } from '../../solo/current-game.svelte';
  import { LEVELS, text } from '../../text/es';
  import CodeKeys from './CodeKeys.svelte';
  import { CodeEntry } from './code-entry.svelte';
  import Friends from './Friends.svelte';
  import { homeTab } from './home-tab.svelte';
  import ResumeCard from './ResumeCard.svelte';
  import SoloLevels from './SoloLevels.svelte';
  import WorldModes from './WorldModes.svelte';

  const TABS = [
    { id: 'alone', title: text.alone },
    { id: 'friends', title: text.friends },
    { id: 'world', title: text.world },
  ] as const;
  const INVITATIONS = {
    alone: text.chooseLevel,
    friends: text.chooseRoom,
    world: text.chooseWorld,
  };

  const unfinished = unfinishedGame();
  const entry = new CodeEntry();

  let isOpening = $state(false);
  let failed = $state(false);

  const isTypingCode = $derived(layout.isPhone && homeTab.current === 'friends' && entry.isOpen);

  $effect(() => {
    void homeTab.current;
    failed = false;
  });

  function resume() {
    if (unfinished?.phase === 'hidden') unfinished.togglePause();
    router.go({ screen: 'solo' });
  }

  async function enter(open: () => Promise<string>) {
    if (isOpening) return;
    isOpening = true;
    failed = false;
    try {
      router.go({ screen: 'room', code: await open() });
    } catch {
      failed = true;
    } finally {
      isOpening = false;
    }
  }
</script>

<Scene fluid>
  {#snippet mark()}<Logo />{/snippet}

  {#snippet panel()}
    <Panel hero={text.title} size="large">
      <div role={failed ? 'alert' : undefined}>
        {failed ? text.notOpened : INVITATIONS[homeTab.current]}
      </div>
      {#snippet beside()}
        {#if homeTab.current !== 'alone'}<NameField />{/if}
      {/snippet}
    </Panel>
  {/snippet}

  {#snippet strip()}
    {#if homeTab.current === 'alone' && unfinished}
      <ResumeCard game={unfinished} onresume={resume} />
    {/if}
  {/snippet}

  {#snippet slab()}
    {#if homeTab.current === 'alone'}
      <SoloLevels />
    {:else if homeTab.current === 'friends'}
      <Friends {entry} onopen={enter} />
    {:else}
      <WorldModes onopen={enter} />
    {/if}
  {/snippet}

  {#snippet deck()}
    {#if isTypingCode}
      <Actions>
        <Pill large onclick={() => entry.close()}>{text.back}</Pill>
        <Pill large disabled={entry.code === ''} onclick={() => entry.erase()}>{text.erase}</Pill>
      </Actions>
    {:else}
      <Switch options={TABS} label={text.options} bind:value={homeTab.current} />
    {/if}
  {/snippet}

  {#snippet side()}
    {#if homeTab.current === 'world'}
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
    {#if account.isOffered}
      <RoundButton
        icon="person"
        label={account.profile ? text.account : text.signIn}
        onclick={() => router.go({ screen: 'account' })}
      />
    {/if}
    <ThemeButton />
  {/snippet}
</Scene>
