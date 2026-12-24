<script lang="ts">
  import Actions from '../../components/Actions.svelte';
  import Options from '../../components/Options.svelte';
  import Panel from '../../components/Panel.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Scene from '../../components/Scene.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import Icon from '../../components/Icon.svelte';
  import { layout } from '../../layout/layout.svelte';
  import type { Room } from '../../room/room.svelte';
  import { LEVELS, MODES, MODE_DETAILS, text } from '../../text/es';
  import Seats from './Seats.svelte';
  import Setup from './Setup.svelte';
  import SetupSheet from './SetupSheet.svelte';
  import ShareButton from './ShareButton.svelte';

  const NOTICE_TIME = 1_800;
  const COPY_LABELS = { idle: text.copyLink, done: text.copied, failed: text.notCopied };

  let { room, onleave }: { room: Room; onleave: () => void } = $props();

  let copy = $state<keyof typeof COPY_LABELS>('idle');
  let isChoosing = $state(false);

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
    if (layout.isPhone && copy !== 'idle') return COPY_LABELS[copy];
    return waitsForHost ? text.waitingForHost(room.host!.name) : text.share;
  });

  async function share() {
    if (!navigator.share) return copyLink();
    try {
      await navigator.share({ title: text.invited(room.code), url: location.href });
    } catch (error) {
      if ((error as DOMException).name !== 'AbortError') await copyLink();
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      copy = 'done';
    } catch {
      copy = 'failed';
    }
    setTimeout(() => (copy = 'idle'), NOTICE_TIME);
  }
</script>

<Scene under={240}>
  {#snippet panel()}
    <Panel hero={room.code}>
      {#snippet label()}{text.room}{/snippet}
      <div>{status}</div>
      {#snippet beside()}
        {#if layout.isPhone}
          <ShareButton isCopied={copy === 'done'} onshare={share} />
        {:else}
          <div class="copy">
            <Pill onclick={copyLink}>
              <Icon name={copy === 'done' ? 'check' : 'link'} size={22} />
              <span aria-live="polite">{COPY_LABELS[copy]}</span>
            </Pill>
          </div>
        {/if}
      {/snippet}
    </Panel>
  {/snippet}

  {#snippet slab()}<Seats {room} />{/snippet}

  {#snippet deck()}
    {#if layout.isTurned}{@render setup()}{/if}
    <Actions>
      {#if room.isHost}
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
      </div>
    {/if}
  {/snippet}

  {#snippet corner()}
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

  :global([data-layout='tall']) {
    .settings {
      text-align: left;
    }

    p {
      display: none;
    }
  }
</style>
