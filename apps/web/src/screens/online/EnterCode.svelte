<script lang="ts">
  import CodeDesk from '../../components/CodeDesk.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import type { CodeEntry } from '../../components/code-entry.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { text } from '../../text';

  let { entry, onclose }: { entry: CodeEntry; onclose: () => void } = $props();
</script>

<svelte:window onkeydown={({ key }) => key === 'Escape' && onclose()} />

<Page
  title={text.haveCode}
  detail={text.codeAdvice}
  exit={{ icon: 'close', label: text.back, act: onclose }}
>
  <CodeDesk {entry} label={text.roomCode} onenter={() => entry.isComplete && entry.submit()} />

  {#snippet actions()}
    {#if !layout.isStacked}
      <Pill icon="copy" onclick={() => entry.pasteFromClipboard()}>{text.pasteCode}</Pill>
    {/if}
    <Pill main disabled={!entry.isComplete} onclick={() => entry.submit()}>
      {entry.isComplete ? text.enter : text.digitsLeft(entry.missing)}
    </Pill>
  {/snippet}
</Page>
