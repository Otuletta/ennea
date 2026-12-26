<script lang="ts">
  import Actions from '../../components/Actions.svelte';
  import Icon from '../../components/Icon.svelte';
  import Options from '../../components/Options.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import Switch from '../../components/Switch.svelte';
  import ShareButton from '../../components/ShareButton.svelte';
  import { Sharing } from '../../components/sharing.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import type { Room } from '../../room/room.svelte';
  import { COPY_LABELS, LEVELS, MODES, MODE_DETAILS, text } from '../../text/es';
  import { powersText } from '../../text/powers';
  import ChatButton from './chat/ChatButton.svelte';
  import CopyCode from './CopyCode.svelte';
  import InviteList from './InviteList.svelte';
  import Seats from './Seats.svelte';
  import Setup from './Setup.svelte';
  import SetupSheet from './SetupSheet.svelte';

  let { room, onleave }: { room: Room; onleave: () => void } = $props();

  const link = new Sharing();

  let isChoosing = $state(false);
  let isInviting = $state(false);
  let failed = $state(false);

  const obstacle = $derived.by(() => {
    if (room.unready.length > 0) return text.waitingFor(room.unready.map(({ name }) => name));
    return room.needsRivals ? text.needsRivals : null;
  });

  const detail = $derived(
    room.settings.mode === 'duel' && room.players.length > 2
      ? text.duelInTeams
      : MODE_DETAILS[room.settings.mode],
  );
  const waitsForHost = $derived(!room.isHost && room.me?.ready && room.host !== undefined);
  const status = $derived.by(() => {
    if (failed) return text.notOpened;
    if (layout.isPhone && link.state !== 'idle') return COPY_LABELS[link.state];
    return waitsForHost ? text.waitingForHost(room.host!.name) : text.share;
  });

  function startInviting() {
    failed = false;
    isInviting = true;
  }
</script>

<Scene under={240}>
  {#snippet panel()}
    <Panel hero={room.code}>
      {#snippet label()}
        <div class="room">{text.room} <CopyCode code={room.code} /></div>
      {/snippet}
      <div>{status}</div>
      {#snippet beside()}
        {#if layout.isPhone}
          <ShareButton
            isCopied={link.state === 'done'}
            onshare={() => link.share({ title: text.invited(room.code), url: location.href })}
          />
        {:else}
          <div class="copy">
            <Pill onclick={() => link.copy(location.href)}>
              <Icon name={link.state === 'done' ? 'check' : 'link'} size={22} />
              <span aria-live="polite">
                {link.state === 'idle' ? text.copyLink : COPY_LABELS[link.state]}
              </span>
            </Pill>
          </div>
        {/if}
      {/snippet}
    </Panel>
  {/snippet}

  {#snippet slab()}
    {#if isInviting}
      <InviteList code={room.code} onfail={() => (failed = true)} />
    {:else}
      <Seats {room} oninvite={friends.accepted.length > 0 ? startInviting : undefined} />
    {/if}
  {/snippet}

  {#snippet deck()}
    {#if layout.isTurned}{@render setup()}{/if}
    <Actions>
      {#if isInviting}
        <Pill large main onclick={() => (isInviting = false)}>{text.backToRoom}</Pill>
      {:else if room.isHost}
        <Pill large main disabled={obstacle !== null} onclick={() => room.send({ type: 'start' })}>
          {obstacle ?? text.start}
        </Pill>
      {:else}
        <Pill large main={!room.me?.ready} onclick={() => room.toggleReady()}>
          {room.me?.ready ? text.notReady : text.ready}
        </Pill>
      {/if}
    </Actions>
  {/snippet}

  {#snippet side()}
    {#if layout.isPhone}
      {#if !layout.isTurned}{@render setup()}{/if}
    {:else}
      <div class="settings">
        <Options
          label={text.mode}
          options={MODES}
          value={room.settings.mode}
          disabled={!room.isHost}
          onpick={(mode) => room.configure({ mode })}
        />
        <p>{detail}</p>
        <Options
          label={text.level}
          options={LEVELS}
          value={room.settings.level}
          disabled={!room.isHost}
          onpick={(level) => room.configure({ level })}
        />
        <div class="powers">
          <Switch
            label={powersText.powers}
            title={powersText.settingDetail}
            isOn={room.settings.powers}
            disabled={!room.isHost}
            onchange={(powers) => room.configure({ powers })}
          />
        </div>
      </div>
    {/if}
  {/snippet}

  {#snippet corner()}
    <ChatButton {room} />
    <RoundButton icon="leave" label={text.leaveRoom} onclick={onleave} />
    <ThemeButton />
  {/snippet}
</Scene>

{#snippet setup()}
  <Setup {room} {detail} onopen={() => (isChoosing = true)} />
{/snippet}

{#if isChoosing && layout.isPhone && room.isHost}
  <SetupSheet {room} onclose={() => (isChoosing = false)} />
{/if}

<style>
  .room {
    display: flex;
    align-items: center;
    gap: calc(14 * var(--u));
  }

  .copy {
    margin-top: calc(20 * var(--u));
  }

  .settings {
    text-align: right;
  }

  p {
    max-width: calc(250 * var(--u));
    margin: calc(8 * var(--u)) 0 calc(38 * var(--u)) auto;
    font-size: max(13px, calc(16 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
    text-wrap: balance;
  }

  .powers {
    display: flex;
    justify-content: flex-end;
    margin-top: calc(24 * var(--u));
  }

  :global([data-layout='tall']) {
    .powers {
      position: absolute;
      top: calc(34 * var(--u));
      right: 0;
      margin: 0;
    }

    .settings {
      position: relative;
      width: 100%;
      text-align: left;
    }

    p {
      display: none;
    }
  }
</style>
