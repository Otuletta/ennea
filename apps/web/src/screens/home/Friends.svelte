<script lang="ts">
  import type { Settings } from '@sudoku/model';

  import Choices from '../../components/Choices.svelte';
  import CodeField from '../../components/CodeField.svelte';
  import CodeSlots from '../../components/CodeSlots.svelte';
  import { router } from '../../navigation/router.svelte';
  import { openRoom } from '../../room/api';
  import { text } from '../../text/es';

  const ITEMS = [
    { id: 'create', title: text.createRoom },
    { id: 'join', title: text.haveCode },
  ] as const;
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
      <span class="code"><CodeSlots {code} /></span>
    {:else}
      {text.createDetail}
    {/if}
  {/snippet}
</Choices>
<div class="field">
  <CodeField
    bind:this={field}
    bind:code
    aria-label={text.roomCode}
    onfocus={() => (current = 1)}
    onpointerenter={() => (current = 1)}
    oncomplete={(complete) => router.go({ screen: 'room', code: complete })}
  />
</div>

<style>
  .code {
    font-size: calc(28 * var(--u));
  }

  .field {
    position: absolute;
    inset: 50% 0 0;
  }
</style>
