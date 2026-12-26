<script lang="ts">
  import { LONGEST_NAME } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import { identity } from '../../room/identity.svelte';
  import { text } from '../../text';
</script>

<label>
  <span>{text.playingAs}</span>
  <input
    aria-label={text.yourName}
    placeholder={text.yourName}
    maxlength={LONGEST_NAME}
    autocomplete="nickname"
    spellcheck="false"
    value={identity.name}
    onchange={(event) => account.rename(event.currentTarget.value)}
  />
</label>

<style>
  label {
    display: flex;
    align-items: center;
    gap: calc(12 * var(--u));
    margin-right: calc(14 * var(--u));
    font-size: max(14px, calc(21 * var(--u)));
    white-space: nowrap;
  }

  input {
    width: calc(190 * var(--u));
    height: max(44px, calc(50 * var(--u)));
    padding: 0 calc(20 * var(--u));
    border-radius: 999px;
    background: var(--chip);
    font-size: max(16px, calc(21 * var(--u)));
    text-overflow: ellipsis;
    outline: none;
    user-select: text;
    -webkit-user-select: text;
  }

  input::placeholder {
    color: var(--soft);
    opacity: 1;
  }

  input:focus {
    box-shadow: inset 0 0 0 2px var(--chosen-rim);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) label {
    gap: calc(8 * var(--u));
    margin-right: calc(10 * var(--u));
    font-size: max(13px, calc(15.5 * var(--u)));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) input {
    width: calc(128 * var(--u));
    padding: 0 calc(14 * var(--u));
  }
</style>
