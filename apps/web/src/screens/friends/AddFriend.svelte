<script lang="ts">
  import { FRIEND_NUMBER_LENGTH } from '@sudoku/model';

  import CodeField from '../../components/CodeField.svelte';
  import CodeSlots from '../../components/CodeSlots.svelte';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { text } from '../../text/es';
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

<div class="add" role="status" in:rise>
  <h2>{text.theirNumber}</h2>
  <CodeSlots code={desk.entry.code} length={FRIEND_NUMBER_LENGTH} grouped />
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

<style>
  .add {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(34 * var(--u));
    font-size: calc(39 * var(--u));
  }

  .add :global(.next) {
    background: var(--lens);
  }

  h2 {
    margin: 0;
    font-size: calc(52 * var(--u));
    font-weight: 300;
    line-height: 1.12;
    letter-spacing: -0.02em;
  }

  :global([data-layout~='phone']) {
    .add {
      gap: calc(22 * var(--u));
      font-size: calc(28.5 * var(--u));
    }

    h2 {
      font-size: calc(42 * var(--u));
    }
  }
</style>
