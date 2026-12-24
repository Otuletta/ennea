<script lang="ts">
  import { untrack } from 'svelte';

  import { CODE_LENGTH, type Person, type Settings } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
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
  import { friends } from '../../friends/friends.svelte';
  import { keepNumber } from '../../friends/kept-number';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { openRoom } from '../../room/api';
  import { search } from '../../room/search.svelte';
  import { LEVELS, text } from '../../text/es';
  import AddFriend from './AddFriend.svelte';
  import CodeKeys from './CodeKeys.svelte';
  import { CodeEntry } from './code-entry.svelte';
  import FriendActions from './FriendActions.svelte';
  import { FriendDesk } from './friend-desk.svelte';
  import GuestAdvice from './GuestAdvice.svelte';
  import People from './People.svelte';
  import RoomChoices from './RoomChoices.svelte';
  import WorldModes from './WorldModes.svelte';

  type Company = 'friends' | 'world';

  const COMPANIES = [
    { id: 'friends', title: text.friends },
    { id: 'world', title: text.world },
  ] as const;
  const FIRST_SETTINGS: Settings = { mode: 'race', level: 'medium' };

  let { company, number }: { company: Company; number?: string } = $props();

  const entry = new CodeEntry(CODE_LENGTH, (code) => router.go({ screen: 'room', code }));
  const desk = new FriendDesk();

  let isOpening = $state(false);
  let failed = $state(false);

  const isMember = $derived(account.profile !== null);
  const isGuest = $derived(account.status === 'ready' && !isMember && account.isOffered);
  const isTypingCode = $derived(layout.isPhone && company === 'friends' && entry.isOpen);
  const step = $derived(company === 'friends' && isMember ? desk.step : 'list');
  const problem = $derived(failed ? text.notOpened : step === 'list' ? '' : desk.problem);
  const advice = $derived.by(() => {
    if (company === 'world') return text.chooseWorld;
    if (isGuest && number) return text.linkNeedsAccount;
    return (isMember && desk.message) || text.chooseRoom;
  });

  $effect.pre(() => {
    if (number) untrack(() => desk.add(number));
  });

  $effect(() => {
    if (number && !desk.isAdding) router.replace({ screen: 'friends' });
  });

  function change(next: Company) {
    failed = false;
    desk.close();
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

  function createRoom(): Promise<string> {
    return openRoom({ access: 'invited', settings: FIRST_SETTINGS });
  }

  async function createRoomFor({ id }: Person): Promise<string> {
    const room = await createRoom();
    await friends.act({ type: 'invite', person: id, room });
    return room;
  }

  function signIn() {
    if (number) keepNumber(number);
    router.go({ screen: 'account' });
  }
</script>

<Scene fluid>
  {#snippet mark()}<Logo />{/snippet}

  {#snippet panel()}
    <Panel hero={text[company]} size="large">
      <div role={problem ? 'alert' : undefined}>{problem || advice}</div>
      {#snippet beside()}<NameField />{/snippet}
    </Panel>
  {/snippet}

  {#snippet slab()}
    {#if step === 'adding'}
      <AddFriend {desk} />
    {:else if company === 'friends'}
      <RoomChoices {entry} oncreate={() => enter(createRoom)} />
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
    {:else if step !== 'list'}
      <FriendActions {desk} {isOpening} oninvite={(person) => enter(() => createRoomFor(person))} />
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
    {:else if layout.isPhone && step === 'adding'}
      <CodeKeys around={625} onpress={(digit) => desk.entry.type(digit)} />
    {:else if isMember}
      <People {desk} />
    {:else if isGuest}
      <GuestAdvice onenter={signIn} />
    {/if}
  {/snippet}

  {#snippet corner()}
    <RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
    <AccountButton />
    <ThemeButton />
  {/snippet}
</Scene>
