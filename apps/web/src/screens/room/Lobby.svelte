<script lang="ts">
  import type { Snippet } from 'svelte';

  import Bar from '../../components/Bar.svelte';
  import BarButton from '../../components/BarButton.svelte';
  import Icon from '../../components/Icon.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import type { Room } from '../../room/room.svelte';
  import { text } from '../../text';
  import ChatButton from './chat/ChatButton.svelte';
  import RoomCode from './RoomCode.svelte';
  import RoomSettings from './RoomSettings.svelte';
  import Seats from './Seats.svelte';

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
  const isReady = $derived(room.me?.ready ?? false);
  const advice = $derived(
    !room.isHost && isReady && room.host ? text.waitingForHost(room.host.name) : '',
  );
</script>

<main>
  <Bar>
    <ChatButton {room} />
    <BarButton icon="leave" label={text.leaveRoom} onclick={onleave} />
    <ThemeButton />
  </Bar>

  <div class="about">
    <div class="code"><RoomCode code={room.code} /></div>
    <div class="settings"><RoomSettings {room} {onpowers} /></div>
  </div>

  <div class="seats"><Seats {room} {oninvite} /></div>

  <div class="start">
    <p role="status">{advice}</p>
    {#if room.isHost}
      <button
        class={{ main: !obstacle }}
        disabled={obstacle !== null}
        onclick={() => room.send({ type: 'start' })}
      >
        {#if !obstacle}<Icon name="playing" size={46} />{/if}
        <span>{obstacle ?? text.start}</span>
      </button>
    {:else}
      <button class={{ main: !isReady }} onclick={() => room.toggleReady()}>
        <span>{isReady ? text.notReady : text.ready}</span>
      </button>
    {/if}
  </div>

  {#if panel}<div class="panel">{@render panel()}</div>{/if}
</main>

<style>
  main {
    position: relative;
    width: min(100vw, calc(1440 * var(--u)));
    height: 100dvh;
    margin: 0 auto;
  }

  .about {
    --part: choices;

    position: absolute;
    top: calc(112 * var(--u));
    bottom: calc(48 * var(--u));
    left: calc(56 * var(--u));
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: calc(390 * var(--u));
  }

  .seats {
    --part: stage;

    position: absolute;
    top: calc(130 * var(--u));
    right: calc(56 * var(--u));
    bottom: calc(230 * var(--u));
    left: calc(530 * var(--u));
  }

  .start {
    --part: start;

    position: absolute;
    right: calc(56 * var(--u));
    bottom: calc(56 * var(--u));
    display: grid;
    justify-items: end;
    gap: calc(14 * var(--u));
  }

  p {
    min-height: 1.35em;
    margin: 0;
    color: var(--soft);
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.35;
  }

  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(14 * var(--u));
    max-width: 100%;
    height: calc(108 * var(--u));
    padding: 0 calc(60 * var(--u));
    border-radius: 999px;
    background: var(--chip);
    font-size: max(20px, calc(32 * var(--u)));
    font-weight: 600;
    line-height: 1.2;
    white-space: nowrap;
    transition:
      background 0.3s ease,
      color 0.3s ease,
      scale 0.25s var(--settle);
  }

  button > :global(svg) {
    margin-left: calc(-12 * var(--u));
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .main {
    background: var(--fill);
    color: var(--on);
  }

  button:enabled:active {
    scale: 0.98;
  }

  @media (hover: hover) {
    button:enabled:not(.main):hover {
      background: var(--chip-lit);
    }

    .main:enabled:hover {
      scale: 1.02;
    }
  }

  .panel {
    position: absolute;
    z-index: 5;
    top: calc(100 * var(--u));
    right: calc(44 * var(--u));
    display: flex;
    width: calc(430 * var(--u));
    min-height: calc(320 * var(--u));
    max-height: calc(100dvh - 260 * var(--u));
    padding: calc(22 * var(--u)) calc(26 * var(--u)) calc(26 * var(--u));
    border-radius: calc(28 * var(--u));
    background: var(--sheet);
    box-shadow: 0 calc(18 * var(--u)) calc(60 * var(--u)) var(--shade);
  }

  .panel > :global([role='dialog']) {
    height: auto;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    main {
      display: flex;
      flex-direction: column;
      width: min(100vw, calc(520 * var(--u)));
      padding: env(safe-area-inset-top) 0
        max(calc(env(safe-area-inset-bottom) + 2 * var(--u)), calc(14 * var(--u)));
    }

    main > :global(header) {
      width: 100%;
    }

    .about {
      display: contents;
    }

    .code,
    .settings,
    .start {
      padding: 0 calc(18 * var(--u));
    }

    .seats,
    .start {
      position: relative;
      inset: auto;
    }

    .code {
      order: 0;
    }

    .seats {
      order: 1;
      flex: 1;
      min-height: 0;
      margin: calc(8 * var(--u)) calc(12 * var(--u));
    }

    .settings {
      order: 2;
    }

    .start {
      order: 3;
      justify-items: stretch;
      gap: calc(4 * var(--u));
      margin-top: calc(8 * var(--u));
      text-align: center;
    }

    p {
      min-height: 0;
      font-size: max(13px, calc(15.5 * var(--u)));
    }

    button {
      height: calc(66 * var(--u));
      padding: 0 calc(20 * var(--u));
      font-size: calc(22 * var(--u));
    }

    button > :global(svg) {
      width: calc(30 * var(--u));
      margin-left: calc(-8 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    main {
      display: grid;
      grid-template:
        'bar bar' auto
        'about seats' minmax(0, 1fr)
        'about start' auto / calc(310 * var(--u)) minmax(0, 1fr);
      gap: calc(4 * var(--u)) calc(28 * var(--u));
      width: min(100vw, calc(800 * var(--u)));
      padding: calc(6 * var(--u)) max(env(safe-area-inset-right), calc(22 * var(--u)))
        max(env(safe-area-inset-bottom), calc(12 * var(--u)))
        max(env(safe-area-inset-left), calc(22 * var(--u)));
    }

    main > :global(header) {
      grid-area: bar;
      padding: 0;
    }

    .about,
    .seats,
    .start {
      position: relative;
      inset: auto;
      width: auto;
    }

    .about {
      grid-area: about;
    }

    .seats {
      grid-area: seats;
      min-height: 0;
    }

    .start {
      display: flex;
      grid-area: start;
      align-items: center;
      justify-content: flex-end;
      gap: calc(16 * var(--u));
    }

    p {
      font-size: max(13px, calc(15 * var(--u)));
    }

    button {
      height: max(46px, calc(56 * var(--u)));
      padding: 0 calc(32 * var(--u));
      font-size: calc(20 * var(--u));
    }

    button > :global(svg) {
      width: calc(26 * var(--u));
    }
  }
</style>
