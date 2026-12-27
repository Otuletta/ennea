<script lang="ts">
  import { LONGEST_NAME } from '@sudoku/model';

  import { account } from '../account/account.svelte';
  import { identity } from '../room/identity.svelte';
  import { text } from '../text';
  import Icon from './Icon.svelte';
</script>

<label>
  <input
    aria-label={text.yourName}
    placeholder={text.yourName}
    maxlength={LONGEST_NAME}
    autocomplete="nickname"
    spellcheck="false"
    value={identity.name}
    onkeydown={({ key, currentTarget }) => key === 'Enter' && currentTarget.blur()}
    onchange={(event) => account.rename(event.currentTarget.value)}
  />
  <Icon name="notes" size={25} />
</label>

<style>
  label {
    display: flex;
    align-items: center;
    gap: calc(10 * var(--u));
    width: 100%;
    height: max(50px, calc(64 * var(--u)));
    padding: 0 calc(22 * var(--u));
    border-radius: 999px;
    background: var(--chip);
    cursor: text;
    transition: box-shadow 0.2s ease;
  }

  label:focus-within {
    box-shadow: inset 0 0 0 2px var(--chosen);
  }

  label > :global(svg) {
    color: var(--soft);
  }

  input {
    flex: 1;
    min-width: 0;
    font-size: max(16px, calc(22 * var(--u)));
    font-weight: 500;
    text-align: center;
    text-overflow: ellipsis;
    outline: none;
    user-select: text;
    -webkit-user-select: text;
  }

  input::placeholder {
    color: var(--soft);
    font-weight: 450;
    opacity: 1;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) label {
    gap: calc(6 * var(--u));
    width: calc(180 * var(--u));
    height: max(44px, calc(50 * var(--u)));
    padding: 0 calc(16 * var(--u));

    & input {
      font-size: max(16px, calc(17 * var(--u)));
      text-align: right;
    }
  }
</style>
