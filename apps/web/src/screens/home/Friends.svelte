<script lang="ts">
  import { CODE_LENGTH, type Settings } from '@sudoku/model';

  import Choices from '../../components/Choices.svelte';
  import { router } from '../../navigation/router.svelte';
  import { openRoom } from '../../room/api';
  import { text } from '../../text/es';
  import CodeField from './CodeField.svelte';

  const ITEMS = [
    { id: 'create', title: text.createRoom },
    { id: 'join', title: text.haveCode },
  ] as const;
  const SLOTS = Array.from({ length: CODE_LENGTH }, (_, slot) => slot);
  const FIRST_SETTINGS: Settings = { mode: 'race', level: 'medium' };

  let { onopen }: { onopen: (open: () => Promise<string>) => void } = $props();

  let current = $state(0);
  let code = $state('');
  let field: CodeField;

  function pick(id: (typeof ITEMS)[number]['id']) {
    if (id === 'join') field.focus();
    else onopen(() => openRoom({ access: 'invited', settings: FIRST_SETTINGS }));
  }

  function typeCode(event: KeyboardEvent) {
    if (event.target instanceof HTMLInputElement) return;
    if (/^[1-9]$/.test(event.key) && !event.metaKey && !event.ctrlKey) field.focus();
  }
</script>

<svelte:window onkeydown={typeCode} />

<Choices items={ITEMS} label={text.rooms} bind:current onpick={({ id }) => pick(id)}>
  {#snippet detail({ id })}
    {#if id === 'join'}
      <span class="code">
        {#each SLOTS as slot (slot)}
          <span class={{ next: slot === code.length }}>{code[slot] ?? ''}</span>
        {/each}
      </span>
    {:else}
      {text.createDetail}
    {/if}
  {/snippet}
</Choices>
<CodeField
  bind:this={field}
  bind:code
  onfocus={() => (current = 1)}
  oncomplete={(complete) => router.go({ screen: 'room', code: complete })}
/>

<style>
  .code {
    display: flex;
    gap: calc(8 * var(--u));
  }

  .code span {
    display: grid;
    place-items: center;
    width: calc(36 * var(--u));
    height: calc(52 * var(--u));
    border-radius: calc(12 * var(--u));
    background: color-mix(in srgb, currentColor 9%, transparent);
    font-size: calc(28 * var(--u));
    font-weight: 500;
  }

  .code .next {
    background: color-mix(in srgb, currentColor 20%, transparent);
  }
</style>
