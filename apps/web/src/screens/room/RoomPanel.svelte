<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Attachment } from 'svelte/attachments';

  import RoundButton from '../../components/RoundButton.svelte';
  import Sheet from '../../components/Sheet.svelte';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { text } from '../../text';

  interface Props {
    title: string;
    step?: string;
    onback?: () => void;
    onclose: () => void;
    aside?: Snippet;
    children: Snippet;
  }

  let { title, step, onback, onclose, aside, children }: Props = $props();

  const focusEachStep: Attachment<HTMLElement> = (panel) => {
    if (step) panel.focus();
  };

  function closeWithEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    onclose();
  }
</script>

{#if layout.name !== 'wide'}
  <Sheet {title} {onback} {onclose} {aside}>{@render children()}</Sheet>
{:else}
  <div
    class="panel"
    role="dialog"
    tabindex="-1"
    aria-label={title}
    onkeydown={closeWithEscape}
    {@attach focusEachStep}
    in:rise={{ duration: 260 }}
  >
    <header>
      {#if onback}<RoundButton icon="back" label={text.back} onclick={onback} />{/if}
      <h2>{title}</h2>
      {@render aside?.()}
      <RoundButton icon="close" label={text.close} onclick={onclose} />
    </header>
    <div class="content">{@render children()}</div>
  </div>
{/if}

<style>
  .panel {
    display: flex;
    flex-direction: column;
    gap: calc(22 * var(--u));
    width: 100%;
    height: 100%;
    outline: none;
  }

  header {
    display: flex;
    flex: none;
    align-items: center;
    margin-right: calc(-14 * var(--u));
  }

  header:has(:global(button[aria-label]:first-child)) {
    margin-left: calc(-14 * var(--u));
  }

  h2 {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: calc(44 * var(--u));
    line-height: 1.1;
    letter-spacing: -0.025em;
    overflow-wrap: anywhere;
    text-wrap: balance;
  }

  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
  }
</style>
