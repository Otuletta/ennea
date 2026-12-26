<script lang="ts">
  import type { Reaction } from '@sudoku/model';

  import { layout } from '../../../layout/layout.svelte';
  import { viewport } from '../../../layout/viewport.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text';
  import PeopleButton from '../people/PeopleButton.svelte';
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
  {#snippet aside()}<PeopleButton {room} />{/snippet}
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
    flex: 1;
    flex-direction: column;
    gap: calc(14 * var(--u));
    min-height: 0;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .content {
    gap: calc(10 * var(--u));
    padding: 0 calc(8 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .chatty {
    height: min(calc(440 * var(--u)), calc(var(--visible) - 150px));
  }

  :global([data-layout~='turned']) .chatty {
    height: min(calc(290 * var(--u)), calc(var(--visible) - 80px));
  }
</style>
