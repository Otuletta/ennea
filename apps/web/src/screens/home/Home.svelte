<script lang="ts">
  import { account } from '../../account/account.svelte';
  import NameField from '../../components/NameField.svelte';
  import Logo from '../../components/Logo.svelte';
  import Options from '../../components/Options.svelte';
  import Panel from '../../components/Panel.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import Switch from '../../components/Switch.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { router } from '../../navigation/router.svelte';
  import { search } from '../../room/search.svelte';
  import { unfinishedGame } from '../../solo/current-game.svelte';
  import { LEVELS, text } from '../../text/es';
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

  let isOpening = $state(false);
  let failed = $state(false);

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

<Scene>
  {#snippet mark()}<Logo />{/snippet}

  {#snippet panel()}
    <Panel hero={text.title}>
      {#snippet label()}{/snippet}
      <div role={failed ? 'alert' : undefined}>
        {failed ? text.notOpened : INVITATIONS[homeTab.current]}
      </div>
      {#if homeTab.current !== 'alone'}<NameField />{/if}
    </Panel>
  {/snippet}

  {#snippet slab()}
    {#if homeTab.current === 'alone'}
      <SoloLevels />
    {:else if homeTab.current === 'friends'}
      <Friends onopen={enter} />
    {:else}
      <WorldModes onopen={enter} />
    {/if}
  {/snippet}

  {#snippet deck()}
    <Switch options={TABS} label={text.options} bind:value={homeTab.current} />
  {/snippet}

  {#snippet side()}
    {#if homeTab.current === 'world'}
      <Options
        label={text.level}
        options={LEVELS}
        value={search.level}
        onpick={(level) => (search.level = level)}
      />
    {:else if homeTab.current === 'alone' && unfinished}
      <ResumeCard game={unfinished} onresume={resume} />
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
