<script lang="ts">
  import type { Reaction } from '@sudoku/model';

  import RoundButton from '../../../components/RoundButton.svelte';
  import Sheet from '../../../components/Sheet.svelte';
  import { rise } from '../../../components/transitions';
  import { layout } from '../../../layout/layout.svelte';
  import { viewport } from '../../../layout/viewport.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text/es';
  import ChatForm from './ChatForm.svelte';
  import Conversation from './Conversation.svelte';
  import Reactions from './Reactions.svelte';

  let { room }: { room: Room } = $props();

  const title = $derived(room.isChatty ? text.chat : text.reactions);
  const close = () => room.talk.close();

  function react(reaction: Reaction) {
    room.talk.react(reaction);
    if (layout.isPhone || !room.isChatty) close();
  }

  function focusWithoutForm(panel: HTMLElement) {
    if (!room.isChatty) panel.focus();
  }

  function closeWithEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    close();
  }
</script>

{#snippet content()}
  <div
    class={['content', { chatty: room.isChatty }]}
    style:--visible="{viewport.height}px"
    style:margin-bottom="{viewport.covered}px"
  >
    {#if room.isChatty}<Conversation {room} />{/if}
    <Reactions onpick={react} />
    {#if room.isChatty}<ChatForm talk={room.talk} disabled={!room.isOnline} />{/if}
  </div>
{/snippet}

{#if layout.isPhone}
  <Sheet {title} onclose={close}>{@render content()}</Sheet>
{:else}
  <div
    class="chat"
    role="dialog"
    tabindex="-1"
    aria-label={title}
    onkeydown={closeWithEscape}
    {@attach focusWithoutForm}
    transition:rise={{ duration: 260 }}
  >
    <header>
      <h2>{title}</h2>
      <RoundButton icon="close" label={text.close} onclick={close} />
    </header>
    {@render content()}
  </div>
{/if}

<style>
  .chat {
    position: fixed;
    z-index: 3;
    top: calc(106 * var(--u));
    right: calc(34 * var(--u));
    width: max(290px, calc(326 * var(--u)));
    padding: calc(12 * var(--u)) calc(10 * var(--u)) calc(10 * var(--u));
    border-radius: calc(34 * var(--u));
    background: var(--sheet);
    backdrop-filter: blur(20px);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair),
      0 calc(24 * var(--u)) calc(60 * var(--u)) var(--shade);
    outline: none;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-left: calc(14 * var(--u));
  }

  h2 {
    margin: 0;
    font-size: max(17px, calc(23 * var(--u)));
    font-weight: 500;
  }

  .content {
    display: flex;
    flex-direction: column;
    gap: calc(10 * var(--u));
  }

  .chatty {
    height: min(calc(540 * var(--u)), 66dvh);
  }

  :global([data-layout='tall']) .chat {
    top: calc(92 * var(--u));
    right: calc(20 * var(--u));
    width: max(300px, calc(380 * var(--u)));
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
