<script lang="ts" module>
  export interface Key {
    digit: number;
    label: string;
    isComplete?: boolean;
  }
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';

  import { text } from '../text';
  import Icon from './Icon.svelte';
  import { land } from './transitions';

  interface Props {
    keys: Key[];
    lit?: number | null;
    resting?: boolean;
    shown?: number;
    noting?: boolean;
    wide?: boolean;
    last?: Snippet;
    onpress: (digit: number) => void;
  }

  let {
    keys,
    lit = null,
    resting = false,
    shown = keys.length,
    noting = false,
    wide = false,
    last,
    onpress,
  }: Props = $props();
</script>

<div class={['keypad', { wide, resting, noting }]} role="group" aria-label={text.digits}>
  {#each keys as { digit, label, isComplete = false }, index (digit)}
    <button
      class={{ complete: isComplete, lit: digit === lit, blank: index >= shown }}
      disabled={resting || shown < keys.length}
      aria-label={label}
      onclick={() => onpress(digit)}
    >
      <b>{digit}</b>
      {#if isComplete}<i in:land><Icon name="check" size={21} /></i>{/if}
    </button>
  {/each}
  {@render last?.()}
</div>

<style>
  .keypad {
    --key: calc(88 * var(--u));

    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: calc(10 * var(--u));
    transition: opacity 0.3s ease;
  }

  .wide {
    --key: max(44px, calc(76 * var(--u)));

    grid-template-columns: repeat(10, minmax(0, 1fr));
  }

  .resting {
    opacity: 0.4;
  }

  .keypad > :global(button) {
    position: relative;
    display: grid;
    place-items: center;
    min-width: 0;
    height: var(--key);
    border-radius: calc(28 * var(--u));
    background: var(--chip);
    font-size: calc(46 * var(--u));
    line-height: 1;
    transition:
      background 0.25s ease,
      color 0.25s ease,
      scale 0.2s ease;
  }

  .wide > :global(button) {
    font-size: calc(40 * var(--u));
  }

  b {
    transition:
      opacity 0.3s ease,
      scale 0.35s var(--bounce);
  }

  .noting b {
    scale: 0.62;
  }

  @media (hover: hover) {
    .keypad > :global(button:enabled:hover) {
      background: var(--chip-lit);
    }
  }

  .keypad > :global(button:enabled:active) {
    scale: 0.94;
  }

  .keypad > .lit {
    background: var(--same);
  }

  .keypad > .complete {
    background: none;
    cursor: default;
  }

  .complete b {
    opacity: 0.6;
    scale: 0.62;
  }

  .complete i {
    position: absolute;
    right: 24%;
    bottom: 22%;
  }

  .blank b {
    opacity: 0;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .keypad {
    --key: max(44px, calc(66 * var(--u)));

    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: calc(8 * var(--u)) calc(6 * var(--u));

    & > :global(button) {
      border-radius: calc(22 * var(--u));
      font-size: calc(34 * var(--u));
    }

    & .complete i {
      right: 12%;
      bottom: 12%;
    }
  }

  :global([data-layout~='turned']) .keypad {
    --key: calc(65 * var(--u));

    gap: calc(8 * var(--u)) calc(6 * var(--u));

    & > :global(button) {
      border-radius: calc(18 * var(--u));
      font-size: calc(32 * var(--u));
    }

    & .complete i {
      right: 10%;
      bottom: 10%;
    }
  }

  :global([data-layout~='turned']) .wide {
    --key: max(40px, calc(52 * var(--u)));

    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
</style>
