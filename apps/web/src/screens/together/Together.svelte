<script lang="ts">
  import AccountButton from '../../components/AccountButton.svelte';
  import Actions from '../../components/Actions.svelte';
  import Logo from '../../components/Logo.svelte';
  import NameField from '../../components/NameField.svelte';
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
  import { LEVELS, text } from '../../text/es';
  import CodeKeys from './CodeKeys.svelte';
  import { CodeEntry } from './code-entry.svelte';
  import Friends from './Friends.svelte';
  import WorldModes from './WorldModes.svelte';

  type Company = 'friends' | 'world';

  const COMPANIES = [
    { id: 'friends', title: text.friends },
    { id: 'world', title: text.world },
  ] as const;
  const TITLES = { friends: text.friendsTitle, world: text.worldTitle };
  const INVITATIONS = { friends: text.chooseRoom, world: text.chooseWorld };

  let { company }: { company: Company } = $props();

  const entry = new CodeEntry();

  let isOpening = $state(false);
  let failed = $state(false);

  const isTypingCode = $derived(layout.isPhone && company === 'friends' && entry.isOpen);

  function change(next: Company) {
    failed = false;
    router.replace({ screen: next });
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
    <Panel hero={TITLES[company]} size="large">
      <div role={failed ? 'alert' : undefined}>
        {failed ? text.notOpened : INVITATIONS[company]}
      </div>
      {#snippet beside()}<NameField />{/snippet}
    </Panel>
  {/snippet}

  {#snippet slab()}
    {#if company === 'friends'}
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
      <Switch options={COMPANIES} label={text.options} value={company} onpick={change} />
    {/if}
  {/snippet}

  {#snippet side()}
    {#if company === 'world'}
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
