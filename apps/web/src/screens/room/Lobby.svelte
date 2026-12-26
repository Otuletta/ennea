<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Player } from '@sudoku/model';

  import Frame from '../../components/Frame.svelte';
  import MatchOptions from '../../components/MatchOptions.svelte';
  import Pill from '../../components/Pill.svelte';
  import { layout } from '../../layout/layout.svelte';
  import type { Room } from '../../room/room.svelte';
  import Hanging, { type Hung } from '../../ropes/Hanging.svelte';
  import { text } from '../../text';
  import ChatButton from './chat/ChatButton.svelte';
  import CopyCode from './CopyCode.svelte';

  interface Props {
    room: Room;
    panel?: Snippet;
    oninvite: () => void;
    onpowers: () => void;
    onleave: () => void;
  }

  let { room, panel, oninvite, onpowers, onleave }: Props = $props();

  const obstacle = $derived.by(() => {
    if (room.unready.length > 0) return text.waitingFor(room.unready.map(({ name }) => name));
    return room.needsRivals ? text.needsRivals : null;
  });
  const isWaitingForHost = $derived(
    !room.isHost && room.me?.ready === true && room.host !== undefined,
  );
  const seats = $derived(text.seatsTaken(room.players.length, room.seats));
  const ropes = $derived<Hung[]>(
    room.players.map((player) => ({
      id: player.id,
      name: player === room.me ? text.you : player.name,
      color: room.colorOf(player),
      isTied: player.ready || player === room.host,
      detail: statusOf(player),
      offer: offerFor(player),
      isAway: player.presence === 'offline',
      label: [player.name, statusOf(player), offerFor(player)].filter(Boolean).join(', '),
      onpick: actionFor(player),
    })),
  );

  function actionFor(player: Player): (() => void) | undefined {
    if (player !== room.me) return () => room.openPerson(player.id);
    return room.canGoAlone ? () => room.goAlone() : undefined;
  }

  function offerFor(player: Player): string | undefined {
    return player === room.me && room.canGoAlone ? text.goAlone : undefined;
  }

  function statusOf(player: Player): string {
    if (player.presence === 'offline') return text.offline;
    if (player === room.host) return text.hosting;
    return player.ready ? text.isReady : '';
  }
</script>

<Frame exit={{ label: text.leaveRoom, act: onleave }} tall={panel !== undefined}>
  {#snippet picture()}<Hanging
      {ropes}
      label={text.players}
      foot={layout.isTurned ? undefined : 300}
    />{/snippet}

  {#if panel}
    <div class="panel">{@render panel()}</div>
  {:else}
    <div class="room">
      <div class="code">
        <CopyCode code={room.code} />
        <span class="seats">{seats}</span>
      </div>
      <MatchOptions
        mode={room.settings.mode}
        level={room.settings.level}
        powers={room.settings.powers}
        details={room.players.length > 2 ? { duel: text.duelInTeams } : undefined}
        disabled={!room.isHost}
        onchange={(change) => room.configure(change)}
        {onpowers}
      />
      {#if isWaitingForHost}
        <p role="status">{text.waitingForHost(room.host!.name)}</p>
      {:else if room.canPair}
        <p>{text.pairAdvice}</p>
      {/if}
    </div>
  {/if}

  {#snippet actions()}
    {#if !panel}
      {#if room.isHost}
        <Pill main whole disabled={obstacle !== null} onclick={() => room.send({ type: 'start' })}>
          {obstacle ?? text.start}
        </Pill>
      {:else}
        <Pill whole main={!room.me?.ready} onclick={() => room.toggleReady()}>
          {room.me?.ready ? text.notReady : text.ready}
        </Pill>
      {/if}
      <Pill onclick={oninvite}>{text.invite}</Pill>
      <ChatButton {room} filled />
    {/if}
  {/snippet}
</Frame>

<style>
  .room {
    display: grid;
    justify-items: start;
    gap: calc(18 * var(--u));
    width: calc(440 * var(--u));
  }

  .panel {
    width: calc(430 * var(--u));
    height: 100%;
    padding: calc(40 * var(--u)) 0 0;
  }

  .code {
    display: flex;
    align-items: center;
    gap: calc(8 * var(--u));
  }

  .seats {
    display: none;
  }

  p {
    margin: 0;
    font-size: max(14px, calc(22 * var(--u)));
    line-height: 1.35;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .room {
      grid-template-columns: minmax(0, 1fr);
      justify-items: stretch;
      gap: 0;
      width: auto;
    }

    .code {
      gap: 0;
    }

    .seats {
      display: block;
      margin-left: auto;
      font-size: max(13px, calc(16 * var(--u)));
      color: var(--soft);
    }

    p {
      font-size: max(13px, calc(16 * var(--u)));
    }
  }

  :global([data-layout~='turned']) .room {
    gap: 0;
    width: calc(300 * var(--u));

    & p {
      font-size: max(13px, calc(15.5 * var(--u)));
    }
  }

  @media (max-height: 600px) and (orientation: portrait), (max-height: 320px) {
    p {
      display: none;
    }
  }
</style>
