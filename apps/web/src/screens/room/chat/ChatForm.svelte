<script lang="ts">
  import { LONGEST_CHAT_TEXT } from '@sudoku/model';

  import Icon from '../../../components/Icon.svelte';
  import { layout } from '../../../layout/layout.svelte';
  import type { Talk } from '../../../room/talk.svelte';
  import { text } from '../../../text';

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
    <Icon name="send" size={24} />
  </button>
</form>

<style>
  p {
    margin: 0;
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.3;
    color: var(--wrong);
  }

  form {
    display: flex;
    flex: none;
    align-items: center;
    height: max(48px, calc(62 * var(--u)));
    padding: 0 calc(7 * var(--u)) 0 calc(24 * var(--u));
    border-radius: 999px;
    background: var(--chip);
  }

  form:focus-within {
    box-shadow: inset 0 0 0 2px var(--accent);
  }

  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    font-size: max(16px, calc(20 * var(--u)));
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
    width: max(40px, calc(48 * var(--u)));
    height: max(40px, calc(48 * var(--u)));
    border-radius: 50%;
    background: var(--fill);
    color: var(--on);
    transition:
      opacity 0.2s ease,
      scale 0.2s ease;
  }

  button:disabled {
    background: none;
    color: inherit;
    opacity: 0.5;
  }

  button:enabled:active {
    scale: 0.94;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    form {
      height: max(50px, calc(58 * var(--u)));
      padding-left: calc(22 * var(--u));
    }

    input {
      font-size: max(16px, calc(18 * var(--u)));
    }

    button {
      width: 44px;
      height: 44px;
    }
  }
</style>
