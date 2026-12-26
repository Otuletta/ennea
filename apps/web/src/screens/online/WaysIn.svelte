<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  import Choices from '../../components/Choices.svelte';
  import CodeField from '../../components/CodeField.svelte';
  import CodeSlots from '../../components/CodeSlots.svelte';
  import type { CodeEntry } from '../../components/code-entry.svelte';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { text } from '../../text';

  const WAYS = ['search', 'create', 'join'] as const;
  const CODE_ROW = WAYS.indexOf('join');

  interface Props {
    entry: CodeEntry;
    onsearch: () => void;
    oncreate: () => void;
  }

  let { entry, onsearch, oncreate }: Props = $props();

  const details = $derived({
    search: { title: text.findMatch, detail: text.searchDetail },
    create: { title: text.createRoom, detail: text.createDetail },
    join: { title: text.haveCode, detail: '' },
  });
  const items = $derived(WAYS.map((id) => ({ id, ...details[id] })));

  let current = $state(0);
  let field = $state<CodeField>();

  function pick(id: (typeof WAYS)[number]) {
    if (id === 'search') onsearch();
    else if (id === 'create') oncreate();
    else if (layout.isPhone) entry.isOpen = true;
    else field?.focus();
  }

  function typeCode(event: KeyboardEvent) {
    if (event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey) return;
    if (!/^[1-9]$/.test(event.key)) return;
    if (layout.isPhone) entry.type(Number(event.key));
    else field?.focus();
  }
</script>

<svelte:window onkeydown={typeCode} />

{#if layout.isPhone && entry.isOpen}
  <div class="entry" role="status" in:rise>
    <h2>{text.roomCode}</h2>
    <CodeSlots code={entry.code} />
  </div>
{:else}
  <Choices {items} label={text.waysToPlay} stacked bind:current onpick={({ id }) => pick(id)}>
    {#snippet detail({ id, detail })}
      {#if id === 'join'}
        <span class="code"><CodeSlots code={entry.code} /></span>
      {:else}
        {detail}
      {/if}
    {/snippet}
  </Choices>
  {#if !layout.isPhone}
    <div class="field">
      <CodeField
        bind:this={field}
        bind:code={entry.code}
        length={CODE_LENGTH}
        aria-label={text.roomCode}
        onfocus={() => (current = CODE_ROW)}
        onpointerenter={() => (current = CODE_ROW)}
        oncomplete={() => entry.submit()}
      />
    </div>
  {/if}
{/if}

<style>
  .code {
    font-size: calc(28 * var(--u));
  }

  .field {
    position: absolute;
    inset: calc(200% / 3) 0 0;
  }

  .entry {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: calc(18 * var(--u));
    padding: 0 calc(28 * var(--u));
    font-size: calc(41 * var(--u));
  }

  .entry :global(.next) {
    background: var(--lens);
  }

  h2 {
    margin: 0;
    font-size: calc(32 * var(--u));
    font-weight: 350;
    line-height: 1.2;
  }

  :global([data-layout~='phone']) .code {
    font-size: calc(39 * var(--u));
  }
</style>
