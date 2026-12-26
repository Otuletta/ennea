<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Attachment } from 'svelte/attachments';

  import RoundButton from '../../components/RoundButton.svelte';
  import Sheet from '../../components/Sheet.svelte';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { text } from '../../text/es';

  interface Props {
    title: string;
    step?: string;
    onback?: () => void;
    onclose: () => void;
    children: Snippet;
  }

  let { title, step, onback, onclose, children }: Props = $props();

  const focusEachStep: Attachment<HTMLElement> = (panel) => {
    if (step) panel.focus();
  };

  function closeWithEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    onclose();
  }
</script>

{#if layout.isPhone}
  <Sheet {title} {onback} {onclose}>{@render children()}</Sheet>
{:else}
  <div
    class="panel"
    role="dialog"
    tabindex="-1"
    aria-label={title}
    onkeydown={closeWithEscape}
    {@attach focusEachStep}
    transition:rise={{ duration: 260 }}
  >
    <header class={{ nested: onback }}>
      {#if onback}<RoundButton icon="back" label={text.back} onclick={onback} />{/if}
      <h2>{title}</h2>
      <RoundButton icon="close" label={text.close} onclick={onclose} />
    </header>
    {@render children()}
  </div>
{/if}

<style>
  .panel {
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
    padding-left: calc(14 * var(--u));
  }

  .nested {
    padding-left: 0;
  }

  h2 {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: max(17px, calc(23 * var(--u)));
    font-weight: 500;
    line-height: 1.2;
    overflow-wrap: anywhere;
    text-wrap: balance;
  }

  :global([data-layout='tall']) .panel {
    top: calc(92 * var(--u));
    right: calc(20 * var(--u));
    width: max(300px, calc(380 * var(--u)));
  }
</style>
