<script lang="ts">
  import { LONGEST_NAME } from '@sudoku/model';

  import { account } from '../account/account.svelte';
  import { identity } from '../room/identity.svelte';
  import { text } from '../text/es';
</script>

<label>
  {text.yourName}
  <input
    maxlength={LONGEST_NAME}
    autocomplete="nickname"
    spellcheck="false"
    value={identity.name}
    onchange={(event) => account.rename(event.currentTarget.value)}
  />
</label>

<style>
  label {
    display: block;
    margin-top: calc(26 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
  }

  input {
    display: block;
    width: 100%;
    padding: calc(4 * var(--u)) 0 calc(8 * var(--u));
    border-bottom: 1px solid var(--rule);
    border-radius: 0;
    font-size: max(18px, calc(30 * var(--u)));
    font-weight: 400;
    color: var(--ink);
    outline: none;
    transition: border-color 0.2s ease;
  }

  input:focus {
    border-color: var(--ink);
  }

  :global([data-layout~='phone']) {
    label {
      width: calc(124 * var(--u));
      margin: 0;
      text-align: left;
    }

    input {
      padding: 0 0 calc(5 * var(--u));
      font-size: max(17px, calc(26 * var(--u)));
      user-select: text;
      -webkit-user-select: text;
    }
  }
</style>
