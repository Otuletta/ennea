<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  import Notice from '../../components/Notice.svelte';
  import Pill from '../../components/Pill.svelte';
  import { CodeEntry } from '../../components/code-entry.svelte';
  import { router } from '../../navigation/router.svelte';
  import { createRoom } from '../../room/api';
  import { Opening } from '../../room/opening.svelte';
  import { text } from '../../text';
  import { transition } from '../../theme/transition';
  import EnterCode from '../online/EnterCode.svelte';

  interface Props {
    title: string;
    body: string;
    onreturn?: () => void;
  }

  let { title, body, onreturn }: Props = $props();

  const entry = new CodeEntry(CODE_LENGTH, (code) => router.go({ screen: 'room', code }));
  const opening = new Opening();
</script>

{#if entry.isOpen}
  <EnterCode {entry} onclose={() => transition('screen', () => entry.close())} />
{:else}
  <Notice {title} body={opening.hasFailed ? text.notOpened : body} scene="lost">
    {#snippet actions()}
      <Pill icon="lock" onclick={() => transition('screen', () => (entry.isOpen = true))}>
        {text.haveCode}
      </Pill>
      {#if onreturn}
        <Pill main icon="playing" onclick={onreturn}>{text.enter}</Pill>
      {:else}
        <Pill main icon="plus" disabled={opening.isBusy} onclick={() => opening.enter(createRoom)}>
          {text.createRoom}
        </Pill>
      {/if}
    {/snippet}
  </Notice>
{/if}
