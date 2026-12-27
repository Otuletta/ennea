<script lang="ts">
  import type { Snippet } from 'svelte';

  import { rise } from './transitions';

  interface Props {
    label: string;
    onclose: () => void;
    children: Snippet;
  }

  let { label, onclose, children }: Props = $props();

  function open(dialog: HTMLDialogElement) {
    dialog.showModal();
    dialog.focus();
  }

  function cancel(event: Event) {
    event.preventDefault();
    onclose();
  }
</script>

<dialog
  tabindex="-1"
  aria-label={label}
  oncancel={cancel}
  transition:rise={{ duration: 320, distance: 26 }}
  {@attach open}
>
  {@render children()}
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
    outline: none;
    background: var(--ground) var(--backdrop);
    color: inherit;
  }

  dialog::backdrop {
    background: none;
  }
</style>
