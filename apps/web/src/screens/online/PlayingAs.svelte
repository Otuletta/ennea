<script lang="ts">
  import { LONGEST_NAME } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import Icon from '../../components/Icon.svelte';
  import { identity } from '../../room/identity.svelte';
  import { text } from '../../text';

  let typed = $derived(identity.name);
</script>

<label>
  <span class="as">{text.playingAs}</span>
  <span class="name">
    <span aria-hidden="true">{typed || text.yourName}</span>
    <input
      aria-label={text.yourName}
      placeholder={text.yourName}
      maxlength={LONGEST_NAME}
      autocomplete="nickname"
      spellcheck="false"
      bind:value={typed}
      onkeydown={({ key, currentTarget }) => key === 'Enter' && currentTarget.blur()}
      onchange={() => account.rename(typed)}
    />
  </span>
  <Icon name="notes" size={24} />
</label>

<style>
  label {
    display: flex;
    align-items: center;
    gap: calc(9 * var(--u));
    height: max(44px, calc(54 * var(--u)));
    margin-left: auto;
    font-size: max(16px, calc(23 * var(--u)));
    white-space: nowrap;
    cursor: text;
  }

  .as,
  label > :global(svg) {
    color: var(--soft);
  }

  .name {
    position: relative;
    max-width: calc(340 * var(--u));
    font-weight: 600;
  }

  .name span {
    display: block;
    min-width: 1ch;
    overflow: hidden;
    white-space: pre;
    visibility: hidden;
  }

  input {
    position: absolute;
    inset: 0;
    width: calc(100% + 0.2em);
    font-weight: 600;
    outline: none;
    user-select: text;
    -webkit-user-select: text;
  }

  input::placeholder {
    color: var(--soft);
    opacity: 1;
  }

  .name:focus-within {
    box-shadow: 0 2px 0 var(--accent);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) label {
    gap: calc(6 * var(--u));
    font-size: max(16px, calc(16 * var(--u)));

    & > :global(svg) {
      width: calc(18 * var(--u));
    }

    & .name {
      max-width: calc(130 * var(--u));
    }
  }
</style>
