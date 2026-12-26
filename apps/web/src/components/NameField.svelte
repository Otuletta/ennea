<script lang="ts">
  import { LONGEST_NAME } from '@sudoku/model';

  import { account } from '../account/account.svelte';
  import { identity } from '../room/identity.svelte';
  import { text } from '../text';
</script>

<input
  aria-label={text.yourName}
  maxlength={LONGEST_NAME}
  autocomplete="nickname"
  spellcheck="false"
  value={identity.name}
  onchange={(event) => account.rename(event.currentTarget.value)}
/>

<style>
  input {
    width: calc(320 * var(--u));
    height: max(44px, calc(62 * var(--u)));
    padding: 0 calc(24 * var(--u));
    border-radius: 999px;
    background: var(--chip);
    font-size: max(16px, calc(26 * var(--u)));
    text-overflow: ellipsis;
    outline: none;
    user-select: text;
    -webkit-user-select: text;
    transition: box-shadow 0.2s ease;
  }

  input:focus {
    box-shadow: inset 0 0 0 2px var(--chosen-rim);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) input {
    width: calc(180 * var(--u));
    height: max(44px, calc(50 * var(--u)));
    padding: 0 calc(18 * var(--u));
    font-size: max(16px, calc(19 * var(--u)));
  }
</style>
