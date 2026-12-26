<script lang="ts">
  import { MISTAKE_LIMITS, chosenLimit } from '../solo/preferences.svelte';
  import { text } from '../text/es';

  let { vertical = false }: { vertical?: boolean } = $props();
</script>

<div class={['limits', { vertical }]} role="radiogroup" aria-label={text.mistakeLimit}>
  {#each MISTAKE_LIMITS as limit (limit)}
    <button
      role="radio"
      aria-checked={limit === chosenLimit.current}
      aria-label={text.limit(limit)}
      title={text.limit(limit)}
      onclick={() => (chosenLimit.current = limit)}
    >
      {limit ?? '∞'}
    </button>
  {/each}
</div>

<style>
  .limits {
    display: flex;
    gap: calc(4 * var(--u));
    padding: calc(5 * var(--u));
    border-radius: calc(32 * var(--u));
    background: var(--chip);
  }

  button {
    flex: 1;
    min-width: max(38px, calc(46 * var(--u)));
    height: max(38px, calc(46 * var(--u)));
    border-radius: calc(28 * var(--u));
    font-size: max(15px, calc(20 * var(--u)));
    font-weight: 550;
    color: var(--soft);
    transition:
      background 0.25s ease,
      color 0.25s ease;
  }

  @media (hover: hover) {
    button:hover {
      color: var(--ink);
    }
  }

  button[aria-checked='true'] {
    background: var(--lens);
    color: var(--lens-ink);
  }

  :global([data-layout~='phone']) {
    .limits {
      gap: 0;
    }

    button {
      min-width: max(42px, calc(50 * var(--u)));
      height: max(44px, calc(58 * var(--u)));
      font-size: max(16px, calc(23 * var(--u)));
    }

    .vertical {
      flex-direction: column;
    }

    .vertical button {
      height: auto;
      min-height: 0;
    }
  }
</style>
