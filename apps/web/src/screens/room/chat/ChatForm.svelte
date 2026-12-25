<script lang="ts">
  import { LONGEST_CHAT_TEXT } from '@sudoku/model';

  import Icon from '../../../components/Icon.svelte';
  import { layout } from '../../../layout/layout.svelte';
  import type { Talk } from '../../../room/talk.svelte';
  import { text } from '../../../text/es';

  let { talk, disabled }: { talk: Talk; disabled: boolean } = $props();

  function submit(event: SubmitEvent) {
    event.preventDefault();
    talk.say();
  }

  function focusWithKeyboard(field: HTMLInputElement) {
    if (!layout.isPhone) field.focus();
  }
</script>

{#if talk.isHurried}<p role="alert">{text.tooFast}</p>{/if}
<form onsubmit={submit}>
  <input
    bind:value={talk.draft}
    aria-label={text.message}
    placeholder={text.writeMessage}
    maxlength={LONGEST_CHAT_TEXT}
    autocomplete="off"
    enterkeyhint="send"
    {@attach focusWithKeyboard}
  />
  <button aria-label={text.send} title={text.send} disabled={disabled || !talk.draft.trim()}>
    <Icon name="send" size={22} />
  </button>
</form>

<style>
  p {
    margin: 0;
    font-size: max(13px, calc(16 * var(--u)));
    text-align: center;
    color: var(--amber);
  }

  form {
    display: flex;
    align-items: center;
    gap: calc(6 * var(--u));
    padding: calc(5 * var(--u));
    border-radius: calc(40 * var(--u));
    background: var(--chip);
  }

  form:focus-within {
    box-shadow: inset 0 0 0 1px var(--rule);
  }

  input {
    flex: 1;
    min-width: 0;
    height: max(40px, calc(46 * var(--u)));
    padding-left: calc(14 * var(--u));
    font-size: max(16px, calc(18 * var(--u)));
    outline: none;
    user-select: text;
    -webkit-user-select: text;
  }

  input::placeholder {
    color: var(--soft);
    opacity: 1;
  }

  button {
    display: grid;
    flex: none;
    place-items: center;
    width: max(40px, calc(46 * var(--u)));
    height: max(40px, calc(46 * var(--u)));
    border-radius: 50%;
    background: var(--lens);
    color: var(--lens-ink);
    transition:
      transform 0.28s var(--bounce),
      opacity 0.2s ease;
  }

  button:disabled {
    background: none;
    color: var(--soft);
  }

  button:enabled:active {
    transform: scale(0.92);
  }

  :global([data-layout~='phone']) {
    input,
    button {
      height: max(44px, calc(60 * var(--u)));
    }

    input {
      font-size: max(16px, calc(21 * var(--u)));
    }

    button {
      width: max(44px, calc(60 * var(--u)));
    }
  }
</style>
