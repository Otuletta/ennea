<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  import Frame from '../../components/Frame.svelte';
  import MatchOptions from '../../components/MatchOptions.svelte';
  import Pill from '../../components/Pill.svelte';
  import Title from '../../components/Title.svelte';
  import { CodeEntry } from '../../components/code-entry.svelte';
  import { router } from '../../navigation/router.svelte';
  import { createRoom } from '../../room/api';
  import { Opening } from '../../room/opening.svelte';
  import { search } from '../../room/search.svelte';
  import Pair from '../../ropes/Pair.svelte';
  import { text } from '../../text';
  import { transition } from '../../theme/transition';
  import EnterCode from './EnterCode.svelte';
  import PlayingAs from './PlayingAs.svelte';

  const entry = new CodeEntry(CODE_LENGTH, (code) => router.go({ screen: 'room', code }));
  const opening = new Opening();

  function openCode() {
    transition('screen', () => (entry.isOpen = true));
  }

  function typeCode(event: KeyboardEvent) {
    if (entry.isOpen || event.target instanceof HTMLInputElement) return;
    if (event.metaKey || event.ctrlKey || !/^[1-9]$/.test(event.key)) return;
    event.preventDefault();
    entry.type(Number(event.key));
  }

  function pasteCode(event: ClipboardEvent) {
    if (entry.isOpen || event.target instanceof HTMLInputElement) return;
    entry.paste(event.clipboardData?.getData('text') ?? '');
  }
</script>

<svelte:window onkeydown={typeCode} onpaste={pasteCode} />

{#if entry.isOpen}
  <EnterCode {entry} onclose={() => transition('screen', () => entry.close())} />
{:else}
  <Frame grounded>
    {#snippet picture()}<Pair hold="apart" />{/snippet}
    {#snippet corner()}<PlayingAs />{/snippet}

    <div class="welcome">
      <div role={opening.hasFailed ? 'alert' : undefined}>
        <Title
          title={text.online}
          detail={opening.hasFailed ? text.notOpened : text.onlineAdvice}
        />
      </div>
      <MatchOptions
        mode={search.mode}
        level={search.level}
        toRight
        onchange={({ mode = search.mode, level = search.level }) => {
          search.mode = mode;
          search.level = level;
        }}
      />
    </div>

    {#snippet actions()}
      <Pill
        main
        whole
        disabled={opening.isBusy}
        onclick={() => opening.enter(() => search.start())}
      >
        {text.findMatch}
      </Pill>
      <Pill disabled={opening.isBusy} onclick={() => opening.enter(createRoom)}>
        {text.createRoom}
      </Pill>
      <Pill class="aside" onclick={openCode}>{text.haveCode}</Pill>
    {/snippet}
  </Frame>
{/if}

<style>
  .welcome {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
  }

  :global(:not([data-layout='tall'], [data-layout~='upright']) .aside) {
    margin-left: auto;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .welcome {
    flex-direction: column;
    align-items: flex-start;
    gap: calc(6 * var(--u));
  }
</style>
