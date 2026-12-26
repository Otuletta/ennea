<script lang="ts">
  import type { Reaction } from '@sudoku/model';

  import { layout } from '../../../layout/layout.svelte';
  import { viewport } from '../../../layout/viewport.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text/es';
  import RoomPanel from '../RoomPanel.svelte';
  import ChatForm from './ChatForm.svelte';
  import Conversation from './Conversation.svelte';
  import Reactions from './Reactions.svelte';

  let { room }: { room: Room } = $props();

  const close = () => room.talk.close();

  function react(reaction: Reaction) {
    room.talk.react(reaction);
    if (layout.isPhone || !room.isChatty) close();
  }
</script>

<RoomPanel
  title={room.isChatty ? text.chat : text.reactions}
  step={room.isChatty ? undefined : 'chat'}
  onclose={close}
>
  <div
    class={['content', { chatty: room.isChatty }]}
    style:--visible="{viewport.height}px"
    style:margin-bottom="{viewport.covered}px"
  >
    {#if room.isChatty}<Conversation {room} />{/if}
    <Reactions onpick={react} />
    {#if room.isChatty}<ChatForm talk={room.talk} disabled={!room.isOnline} />{/if}
  </div>
</RoomPanel>

<style>
  .content {
    display: flex;
    flex-direction: column;
    gap: calc(10 * var(--u));
  }

  .chatty {
    height: min(calc(540 * var(--u)), 66dvh);
  }

  :global([data-layout~='phone']) {
    .content {
      padding: 0 calc(8 * var(--u));
      transition: margin-bottom 0.2s ease;
    }

    .chatty {
      height: min(calc(500 * var(--u)), calc(var(--visible) - 130 * var(--u)));
    }
  }

  :global([data-layout~='turned']) .chatty {
    height: calc(var(--visible) - 100 * var(--u));
  }
</style>
