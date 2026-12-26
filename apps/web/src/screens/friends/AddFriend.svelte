<script lang="ts">
  import { FRIEND_NUMBER_LENGTH } from '@sudoku/model';

  import CodeField from '../../components/CodeField.svelte';
  import CodeKeys from '../../components/CodeKeys.svelte';
  import CodeSlots from '../../components/CodeSlots.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { text } from '../../text';
  import type { FriendDesk } from './friend-desk.svelte';

  let { desk }: { desk: FriendDesk } = $props();

  function type(event: KeyboardEvent) {
    if (event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey) return;
    if (/^[1-9]$/.test(event.key)) desk.entry.type(Number(event.key));
    else if (event.key === 'Backspace') desk.entry.erase();
  }

  function submit(event: KeyboardEvent) {
    if (event.key === 'Enter') void desk.ask();
  }
</script>

<svelte:window onkeydown={type} />

<div class="add">
  <div class="number" role="status">
    <CodeSlots code={desk.entry.code} length={FRIEND_NUMBER_LENGTH} />
    {#if !layout.isPhone}
      <CodeField
        bind:code={desk.entry.code}
        length={FRIEND_NUMBER_LENGTH}
        aria-label={text.theirNumber}
        onkeydown={submit}
        {@attach (field: HTMLElement) => field.focus()}
      />
    {/if}
  </div>
  <CodeKeys onpress={(digit) => desk.entry.type(digit)} onerase={() => desk.entry.erase()} />
</div>

<style>
  .add {
    position: absolute;
    top: 50%;
    right: 0;
    display: grid;
    gap: calc(34 * var(--u));
    width: calc(700 * var(--u));
    translate: 0 -50%;
  }

  .number {
    position: relative;
    justify-self: center;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .add {
    position: static;
    flex: 1;
    grid-template-rows: 1fr auto;
    gap: 0;
    min-height: 0;
    width: auto;
    translate: none;

    & .number {
      align-self: center;
    }
  }

  :global([data-layout~='turned']) .add {
    gap: calc(26 * var(--u));
    width: calc(384 * var(--u));
  }
</style>
