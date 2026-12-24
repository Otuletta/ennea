<script lang="ts">
  import type { Settings } from '@sudoku/model';

  import Choices from '../../components/Choices.svelte';
  import CodeField from '../../components/CodeField.svelte';
  import CodeSlots from '../../components/CodeSlots.svelte';
  import { rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { openRoom } from '../../room/api';
  import { text } from '../../text/es';
  import type { CodeEntry } from './code-entry.svelte';

  const ITEMS = [
    { id: 'create', title: text.createRoom },
    { id: 'join', title: text.haveCode },
  ] as const;
  const FIRST_SETTINGS: Settings = { mode: 'race', level: 'medium' };

  interface Props {
    entry: CodeEntry;
    onopen: (open: () => Promise<string>) => void;
  }

  let { entry, onopen }: Props = $props();

  let current = $state(0);
  let field = $state<CodeField>();

  function pick(id: (typeof ITEMS)[number]['id']) {
    if (id === 'create') onopen(() => openRoom({ access: 'invited', settings: FIRST_SETTINGS }));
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
  <Choices items={ITEMS} label={text.rooms} stacked bind:current onpick={({ id }) => pick(id)}>
    {#snippet detail({ id })}
      {#if id === 'join'}
        <span class="code"><CodeSlots code={entry.code} /></span>
      {:else}
        {text.createDetail}
      {/if}
    {/snippet}
  </Choices>
  {#if !layout.isPhone}
    <div class="field">
      <CodeField
        bind:this={field}
        bind:code={entry.code}
        aria-label={text.roomCode}
        onfocus={() => (current = 1)}
        onpointerenter={() => (current = 1)}
        oncomplete={(code) => entry.submit(code)}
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
    inset: 50% 0 0;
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
