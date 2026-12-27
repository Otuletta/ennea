<script lang="ts">
  import { CODE_LENGTH, type Level, type Mode } from '@sudoku/model';

  import ModeScene from '../../components/ModeScene.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import { CodeEntry } from '../../components/code-entry.svelte';
  import { dissolve, rise } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { createRoom } from '../../room/api';
  import { Opening } from '../../room/opening.svelte';
  import { search } from '../../room/search.svelte';
  import { LEVELS, MODES, MODE_DETAILS, text } from '../../text';
  import { transition } from '../../theme/transition';
  import EnterCode from './EnterCode.svelte';
  import PlayingAs from './PlayingAs.svelte';
  import WordWheel from './WordWheel.svelte';

  const entry = new CodeEntry(CODE_LENGTH, (code) => router.go({ screen: 'room', code }));
  const opening = new Opening();

  const modes = $derived(Object.entries(MODES).map(([id, title]) => ({ id: id as Mode, title })));
  const levels = $derived(
    Object.entries(LEVELS).map(([id, title]) => ({ id: id as Level, title })),
  );
  const scene = $derived.by((): [number, number] => {
    if (layout.isTurned) return [210, 118];
    if (layout.isTall) return [340, 210];
    return layout.isUpright ? [270, 168] : [400, 300];
  });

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
  <Page
    title={text.online}
    detail={opening.hasFailed ? text.notOpened : undefined}
    isAlert={opening.hasFailed}
  >
    {#snippet aside()}<PlayingAs />{/snippet}

    <div class="choice">
      <div class="modes">
        <WordWheel
          endless
          label={text.mode}
          words={modes}
          value={search.mode}
          onturn={(mode) => (search.mode = mode)}
        />
      </div>
      <div class="scene">
        {#key search.mode}
          <div class="picture" out:dissolve={{ duration: 160 }}>
            <ModeScene mode={search.mode} within={scene} />
          </div>
          <p in:rise={{ duration: 320, distance: 8 }}>{MODE_DETAILS[search.mode]}</p>
        {/key}
      </div>
      <div class="levels">
        <WordWheel
          toRight
          label={text.level}
          words={levels}
          value={search.level}
          onturn={(level) => (search.level = level)}
        />
      </div>
    </div>

    {#snippet actions()}
      <Pill icon="lock" onclick={openCode}>
        {layout.isUpright ? text.withCode : text.haveCode}
      </Pill>
      <Pill icon="plus" disabled={opening.isBusy} onclick={() => opening.enter(createRoom)}>
        {text.createRoom}
      </Pill>
      <Pill
        main
        icon="online"
        disabled={opening.isBusy}
        onclick={() => opening.enter(() => search.start())}
      >
        {text.findMatch}
      </Pill>
    {/snippet}
  </Page>
{/if}

<style>
  .choice {
    position: absolute;
    top: calc(170 * var(--u));
    right: calc(56 * var(--u));
    left: calc(56 * var(--u));
    display: grid;
    grid-template-columns: calc(454 * var(--u)) minmax(0, 1fr) calc(454 * var(--u));
    height: calc(560 * var(--u));
  }

  .choice::after {
    content: '';
    position: absolute;
    top: calc(50% + 47 * var(--u));
    right: 0;
    left: 0;
    height: calc(2 * var(--u));
    border-radius: 9px;
    background: var(--rule);
  }

  .modes,
  .levels {
    height: 100%;
  }

  .scene {
    position: relative;
    z-index: 1;
    display: grid;
    justify-items: center;
    align-content: start;
    text-align: center;
    pointer-events: none;
  }

  .picture {
    display: flex;
    grid-area: 1 / 1;
    align-items: flex-end;
    height: calc(327 * var(--u));
  }

  p {
    grid-area: 2 / 1;
    width: calc(340 * var(--u));
    margin: calc(40 * var(--u)) 0 0;
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
    text-wrap: balance;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .choice {
      position: relative;
      inset: auto;
      flex: 1;
      grid-template: 'scene scene' minmax(0, 1fr) 'modes levels' calc(290 * var(--u)) / 1.2fr 1fr;
      row-gap: calc(12 * var(--u));
      height: auto;
      min-height: 0;
      padding: 0 calc(18 * var(--u));
    }

    .choice::after {
      z-index: -1;
      top: auto;
      bottom: calc(145 * var(--u) - 29 * var(--u));
      height: calc(58 * var(--u));
      border-radius: 99px;
      background: var(--chip);
    }

    .modes {
      grid-area: modes;
    }

    .levels {
      grid-area: levels;
    }

    .scene {
      grid-area: scene;
      grid-template-rows: minmax(0, auto) auto;
      align-content: end;
      min-height: 0;
      padding-top: calc(8 * var(--u));
    }

    .picture {
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      height: auto;
      min-height: 0;
    }

    p {
      width: calc(310 * var(--u));
      height: calc(46 * var(--u));
      margin-top: calc(18 * var(--u));
      font-size: max(14px, calc(17 * var(--u)));
      line-height: 1.35;
    }
  }

  :global([data-layout~='turned']) {
    .choice {
      position: relative;
      inset: auto;
      flex: 1;
      grid-template-columns: calc(270 * var(--u)) minmax(0, 1fr) calc(270 * var(--u));
      height: auto;
      min-height: 0;
    }

    .choice::after {
      top: calc(50% + 20 * var(--u));
      height: max(1px, calc(1.5 * var(--u)));
    }

    .levels {
      grid-column: 3;
    }

    .scene {
      position: absolute;
      inset: 0;
    }

    .scene {
      grid-template-rows: calc(50% + 20 * var(--u)) auto;
    }

    .picture {
      height: 100%;
    }

    p {
      width: calc(230 * var(--u));
      margin-top: calc(12 * var(--u));
      font-size: max(12.5px, calc(14.5 * var(--u)));
      line-height: 1.3;
    }
  }
</style>
