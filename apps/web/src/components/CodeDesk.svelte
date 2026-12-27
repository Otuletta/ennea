<script lang="ts">
  import type { FullAutoFill } from 'svelte/elements';

  import { layout } from '../layout/layout.svelte';
  import { DIGITS } from '../play/cells';
  import { text } from '../text';
  import CodeField from './CodeField.svelte';
  import Icon from './Icon.svelte';
  import type { CodeEntry } from './code-entry.svelte';
  import { dissolve, land } from './transitions';

  interface Props {
    entry: CodeEntry;
    label: string;
    autocomplete?: FullAutoFill;
    onenter?: () => void;
  }

  let { entry, label, autocomplete = 'off', onenter }: Props = $props();

  const slots = $derived(Array.from({ length: entry.length }, (_, slot) => slot));

  function type(event: KeyboardEvent) {
    if (event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey) return;
    if (/^[1-9]$/.test(event.key)) entry.type(Number(event.key));
    else if (event.key === 'Backspace') entry.erase();
    else if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) onenter?.();
  }

  function focus(field: HTMLElement) {
    if (!layout.isPhone) field.focus();
  }
</script>

<svelte:window
  onkeydown={type}
  onpaste={({ target, clipboardData }) => {
    if (!(target instanceof HTMLInputElement)) entry.paste(clipboardData?.getData('text') ?? '');
  }}
/>

<div class={['desk', { long: entry.length > 6 }]} style:--amount={entry.length}>
  <div class="code">
    <div class="slots" aria-hidden="true">
      {#each slots as slot (slot)}
        <span
          class={{
            apart: slot % 3 === 2 && slot < entry.length - 1,
            filled: entry.code[slot],
            next: slot === entry.code.length,
          }}
        >
          <i></i>
          {#if entry.code[slot]}
            <b in:land={{ duration: 320 }} out:dissolve={{ duration: 130 }}>{entry.code[slot]}</b>
          {/if}
        </span>
      {/each}
    </div>
    <CodeField
      code={entry.code}
      length={entry.length}
      aria-label={label}
      {autocomplete}
      onchange={(code) => entry.paste(code)}
      onkeydown={(event: KeyboardEvent) => event.key === 'Enter' && onenter?.()}
      {@attach focus}
    />
  </div>

  <div class="keys" role="group" aria-label={text.digits}>
    {#each DIGITS as digit (digit)}
      <button aria-label={String(digit)} onclick={() => entry.type(digit)}><b>{digit}</b></button>
    {/each}
    {#if layout.isStacked}
      <button class="paste" onclick={() => entry.pasteFromClipboard()}>
        <Icon name="copy" size={26} />{text.paste}
      </button>
    {/if}
    <button aria-label={text.erase} title={text.erase} onclick={() => entry.erase()}>
      <Icon name="erase" size={42} />
    </button>
  </div>
</div>

<style>
  .desk {
    --width: 1328;
    --size: 318;
    --between: 70;
    --slot: calc((var(--width) - (var(--amount) / 3 - 1) * var(--between)) / var(--amount));

    position: absolute;
    top: calc(196 * var(--u));
    left: calc(56 * var(--u));
    width: calc(var(--width) * var(--u));
  }

  .long {
    --size: 214;
    --between: 46;

    top: calc(226 * var(--u));
  }

  .code {
    position: relative;
  }

  .slots {
    display: flex;
    font-family: var(--figures);
    font-size: calc(var(--size) * var(--u));
    line-height: 0.8;
  }

  span {
    position: relative;
    display: grid;
    place-items: end center;
    width: calc(var(--slot) * var(--u));
    height: 0.8em;
    color: var(--figure);
  }

  span:nth-child(even) {
    color: var(--figure-even);
  }

  .apart {
    margin-right: calc(var(--between) * var(--u));
  }

  b {
    position: relative;
    grid-area: 1 / 1;
    height: 0.78em;
  }

  i {
    --thick: calc(10 * var(--u));

    position: absolute;
    right: 13%;
    bottom: calc(var(--thick) * -1.2);
    left: 13%;
    height: var(--thick);
    border-radius: 99px;
    background: var(--rule);
    transition:
      background 0.25s ease,
      opacity 0.25s ease;
  }

  .next i {
    background: var(--accent);
  }

  .filled i {
    height: calc(var(--thick) * 2);
    border-radius: 50%;
    background: radial-gradient(closest-side, var(--stand), transparent);
  }

  .keys {
    display: grid;
    grid-template-columns: repeat(10, minmax(0, 1fr));
    gap: calc(12 * var(--u));
    margin-top: calc(85 * var(--u));
  }

  .long .keys {
    margin-top: calc(108 * var(--u));
  }

  button {
    display: grid;
    place-items: center;
    height: calc(136 * var(--u));
    border-radius: calc(30 * var(--u));
    background: var(--chip);
    transition:
      background 0.2s ease,
      scale 0.3s var(--bounce);
  }

  button b {
    height: auto;
    color: var(--figure);
    font-family: var(--figures);
    font-size: calc(88 * var(--u));
    line-height: 1;
  }

  button:active {
    scale: 0.95;
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip-lit);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .desk {
      --width: 366;
      --size: 92;
      --between: 20;

      position: static;
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: space-between;
      width: auto;
      min-height: 0;
      margin: calc(12 * var(--u)) calc(-6 * var(--u)) 0;
    }

    .long {
      --size: 62;
      --between: 13;
    }

    i {
      --thick: calc(5 * var(--u));
    }

    .code {
      margin: auto 0;
      padding: calc(6 * var(--u)) 0 calc(14 * var(--u));
    }

    .keys {
      flex: 0 1 calc(368 * var(--u));
      grid-template-columns: repeat(3, minmax(0, 1fr));
      grid-auto-rows: minmax(44px, 1fr);
      gap: calc(8 * var(--u));
      min-height: 0;
      margin-top: 0;
    }

    .long .keys {
      flex-basis: calc(344 * var(--u));
      margin-top: 0;
    }

    button {
      height: auto;
      border-radius: calc(24 * var(--u));
    }

    button b {
      font-size: calc(50 * var(--u));
    }

    button > :global(svg) {
      width: calc(28 * var(--u));
    }

    .paste {
      display: flex;
      grid-column: span 2;
      align-items: center;
      justify-content: center;
      gap: calc(9 * var(--u));
      font-size: max(16px, calc(18 * var(--u)));
      font-weight: 500;
    }

    .paste > :global(svg) {
      width: calc(23 * var(--u));
    }
  }

  :global([data-layout='tall']) .desk {
    --width: 496;
    --size: 124;
    --between: 26;

    &.long {
      --size: 84;
    }
  }

  :global([data-layout~='turned']) {
    .desk {
      --width: 780;
      --size: 132;
      --between: 40;

      position: static;
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: space-evenly;
      width: 100%;
      min-height: 0;
    }

    .long {
      --size: 112;
      --between: 24;
    }

    .slots {
      justify-content: center;
    }

    i {
      --thick: calc(5 * var(--u));
    }

    .keys,
    .long .keys {
      gap: calc(8 * var(--u));
      margin: 0;
    }

    button {
      height: max(44px, calc(62 * var(--u)));
      border-radius: calc(16 * var(--u));
    }

    button b {
      font-size: calc(38 * var(--u));
    }

    button > :global(svg) {
      width: calc(24 * var(--u));
    }
  }
</style>
