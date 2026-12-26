<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  import CodeField from '../../components/CodeField.svelte';
  import CodeKeys from '../../components/CodeKeys.svelte';
  import CodeSlots from '../../components/CodeSlots.svelte';
  import Frame from '../../components/Frame.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import Title from '../../components/Title.svelte';
  import type { CodeEntry } from '../../components/code-entry.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { text } from '../../text';

  let { entry, onclose }: { entry: CodeEntry; onclose: () => void } = $props();

  let field = $state<CodeField>();

  $effect(() => field?.focus());

  function handleKey(event: KeyboardEvent) {
    if (event.key === 'Escape') onclose();
    if (!layout.isPhone || event.metaKey || event.ctrlKey) return;
    if (/^[1-9]$/.test(event.key)) entry.type(Number(event.key));
    if (event.key === 'Backspace') entry.erase();
  }
</script>

<svelte:window onkeydown={handleKey} />

<Frame>
  {#snippet corner()}
    <RoundButton icon="close" label={text.back} onclick={onclose} />
  {/snippet}

  <div class="entry">
    <Title title={text.haveCode} detail={text.codeAdvice} small />
    <div class="code" role="status">
      <CodeSlots code={entry.code} />
      {#if !layout.isPhone}
        <CodeField
          bind:this={field}
          bind:code={entry.code}
          length={CODE_LENGTH}
          aria-label={text.roomCode}
          oncomplete={() => entry.submit()}
        />
      {/if}
    </div>
  </div>

  {#snippet actions()}
    <div class="keys">
      <CodeKeys onpress={(digit) => entry.type(digit)} onerase={() => entry.erase()} />
    </div>
  {/snippet}
</Frame>

<style>
  .entry {
    display: grid;
    gap: calc(52 * var(--u));
  }

  .code {
    position: relative;
    width: fit-content;
  }

  .code > :global(input) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: text;
  }

  .keys {
    width: calc(980 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .entry {
      flex: 1;
      align-content: space-between;
      padding: calc(70 * var(--u)) 0 calc(30 * var(--u));
    }

    .code {
      margin: 0 auto;
    }

    .keys {
      width: 100%;
    }
  }

  :global([data-layout~='turned']) {
    .entry {
      grid-template-columns: auto auto;
      align-items: center;
      justify-content: space-between;
    }

    .keys {
      width: 100%;
    }
  }
</style>
