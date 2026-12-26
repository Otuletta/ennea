<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fade } from 'svelte/transition';

  import Horizon from '../layout/Horizon.svelte';
  import { layout } from '../layout/layout.svelte';
  import { text } from '../text';
  import RoundButton from './RoundButton.svelte';
  import { rise } from './transitions';

  const CLOSING_DRAG = 90;

  interface Props {
    title: string;
    onback?: () => void;
    onclose: () => void;
    aside?: Snippet;
    children: Snippet;
  }

  let { title, onback, onclose, aside, children }: Props = $props();

  let grabbedAt = $state<number | null>(null);
  let drag = $state(0);

  let sheet: HTMLElement;

  function open(dialog: HTMLDialogElement) {
    dialog.showModal();
    sheet.focus();
  }

  function grab(event: PointerEvent & { currentTarget: HTMLElement }) {
    if ((event.target as Element).closest('button')) return;
    grabbedAt = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pull(event: PointerEvent) {
    if (grabbedAt !== null) drag = Math.max(0, event.clientY - grabbedAt);
  }

  function release() {
    if (drag > CLOSING_DRAG) onclose();
    else drag = 0;
    grabbedAt = null;
  }

  function cancel(event: Event) {
    event.preventDefault();
    onclose();
  }
</script>

<dialog aria-labelledby="sheet-title" oncancel={cancel} {@attach open}>
  <button
    class="veil"
    tabindex="-1"
    aria-hidden="true"
    onclick={onclose}
    transition:fade={{ duration: 260 }}
  ></button>
  <div
    bind:this={sheet}
    tabindex="-1"
    class={['sheet', { grabbed: grabbedAt !== null }]}
    style:translate="0 {drag}px"
    transition:rise={{ duration: 420, distance: 640 }}
  >
    <header
      class={{ deeper: onback }}
      role="presentation"
      onpointerdown={grab}
      onpointermove={pull}
      onpointerup={release}
      onpointercancel={release}
    >
      {#if onback}<RoundButton icon="back" label={text.back} onclick={onback} />{/if}
      <h2 id="sheet-title">{title}</h2>
      {@render aside?.()}
      <RoundButton icon="close" label={text.close} onclick={onclose} />
    </header>
    <div class="content">{@render children()}</div>
  </div>
  {#if layout.isUpright}<Horizon color="var(--sheet)" />{/if}
</dialog>

<style>
  dialog {
    position: fixed;
    inset: 0;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: 0;
    overflow: clip;
    border: 0;
    background: none;
    color: inherit;
  }

  dialog::backdrop {
    background: none;
  }

  .veil {
    position: absolute;
    inset: 0;
    background: var(--veil);
  }

  .sheet {
    position: absolute;
    inset: auto 0 0;
    display: flex;
    flex-direction: column;
    max-height: calc(100% - 24 * var(--u));
    border-radius: calc(34 * var(--u)) calc(34 * var(--u)) 0 0;
    background: var(--sheet);
    outline: none;
    transition: translate 0.35s var(--glide);
  }

  .grabbed {
    transition: none;
  }

  header {
    display: flex;
    flex: none;
    align-items: center;
    gap: calc(4 * var(--u));
    padding: calc(16 * var(--u)) calc(12 * var(--u)) calc(6 * var(--u)) calc(24 * var(--u));
    touch-action: none;
  }

  .deeper {
    padding-left: calc(8 * var(--u));
  }

  h2 {
    flex: 1;
    min-width: 0;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: calc(30 * var(--u));
    line-height: 1.2;
    letter-spacing: -0.02em;
  }

  .content {
    flex: 1;
    min-height: 0;
    padding: 0 calc(10 * var(--u)) calc(env(safe-area-inset-bottom) + 18 * var(--u));
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
  }

  :global([data-layout='tall']) .sheet {
    right: calc(50vw - 230 * var(--u));
    left: calc(50vw - 230 * var(--u));
  }

  :global([data-layout~='turned']) .sheet {
    right: calc(50vw - 300 * var(--u));
    left: calc(50vw - 300 * var(--u));
    max-height: calc(100% - 8 * var(--u));

    & header {
      padding: calc(8 * var(--u)) calc(10 * var(--u)) 0 calc(24 * var(--u));
    }

    & h2 {
      font-size: calc(24 * var(--u));
    }
  }
</style>
