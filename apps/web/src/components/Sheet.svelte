<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fade } from 'svelte/transition';

  import Horizon from '../layout/Horizon.svelte';
  import { layout } from '../layout/layout.svelte';
  import { text } from '../text/es';
  import RoundButton from './RoundButton.svelte';
  import { rise } from './transitions';

  const CLOSING_DRAG = 90;

  interface Props {
    title: string;
    warning?: string;
    aside?: Snippet;
    wide?: boolean;
    onback?: () => void;
    onclose: () => void;
    children: Snippet;
  }

  let { title, warning, aside, wide = false, onback, onclose, children }: Props = $props();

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
    class={['sheet', { wide, grabbed: grabbedAt !== null }]}
    style:translate="0 {drag}px"
    transition:rise={{ duration: 420, distance: 640 }}
  >
    <header
      class={{ nested: onback, shared: aside }}
      role="presentation"
      onpointerdown={grab}
      onpointermove={pull}
      onpointerup={release}
      onpointercancel={release}
    >
      {#if onback}<RoundButton icon="back" label={text.back} onclick={onback} />{/if}
      <h2 id="sheet-title">{title}</h2>
      {#if warning}<p>{warning}</p>{/if}
      {@render aside?.()}
    </header>
    {@render children()}
  </div>
  {#if !layout.isTurned}<Horizon color="var(--sheet-solid)" />{/if}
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
    background: rgb(2 6 12 / 0.62);
  }

  .sheet {
    position: absolute;
    inset: auto 0 0;
    max-height: 100%;
    padding: 0 calc(8 * var(--u)) calc(env(safe-area-inset-bottom) + 18 * var(--u));
    border-radius: calc(42 * var(--u)) calc(42 * var(--u)) 0 0;
    background: var(--sheet-solid);
    box-shadow:
      inset 0 1px 0 var(--edge),
      0 calc(-30 * var(--u)) calc(80 * var(--u)) var(--shade);
    outline: none;
    transition: translate 0.35s var(--glide);
  }

  :global([data-layout~='turned']) .sheet {
    padding-bottom: calc(env(safe-area-inset-bottom) + 8 * var(--u));
  }

  .grabbed {
    transition: none;
  }

  header {
    position: relative;
    padding: calc(38 * var(--u)) calc(22 * var(--u)) calc(12 * var(--u));
    touch-action: none;
  }

  .nested {
    display: flex;
    align-items: center;
    padding-left: calc(6 * var(--u));
  }

  .shared {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  header::before {
    content: '';
    position: absolute;
    top: calc(12 * var(--u));
    left: 50%;
    width: calc(50 * var(--u));
    height: calc(6 * var(--u));
    border-radius: calc(3 * var(--u));
    background: var(--rule);
    translate: -50%;
  }

  h2,
  p {
    margin: 0;
  }

  h2 {
    font-size: calc(35 * var(--u));
    font-weight: 350;
    line-height: 1.2;
    letter-spacing: -0.01em;
  }

  p {
    font-size: max(14px, calc(19 * var(--u)));
    font-weight: 600;
    color: var(--amber);
  }

  :global([data-layout~='turned']) {
    .sheet {
      --width: max(430px, calc(540 * var(--u)));

      right: calc((100vw - var(--width)) / 2);
      left: calc((100vw - var(--width)) / 2);
    }

    .wide {
      --width: max(590px, calc(780 * var(--u)));
    }

    header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      padding: calc(24 * var(--u)) calc(22 * var(--u)) calc(4 * var(--u));
    }

    .nested {
      align-items: center;
      justify-content: start;
      padding-left: calc(6 * var(--u));
    }

    h2 {
      font-size: calc(29 * var(--u));
    }
  }
</style>
