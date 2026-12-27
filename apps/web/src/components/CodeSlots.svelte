<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  import { dissolve, land } from './transitions';

  let { code, length = CODE_LENGTH }: { code: string; length?: number } = $props();

  const slots = $derived(Array.from({ length }, (_, slot) => slot));
</script>

<span class={['slots', { long: length > 6 }]}>
  {#each slots as slot (slot)}
    <span class={['slot', { apart: slot > 0 && slot % 3 === 0 && length % 3 === 0 }]}>
      {#if code[slot]}
        <b in:land={{ duration: 260 }} out:dissolve={{ duration: 120 }}>{code[slot]}</b>
      {:else}
        <i class={{ next: slot === code.length }}></i>
      {/if}
    </span>
  {/each}
</span>

<style>
  .slots {
    --slot: 122;
    --size: 190;
    --dot: 24;

    display: flex;
    gap: calc(8 * var(--u));
    height: calc(var(--size) * 1.1 * var(--u));
    font-size: calc(var(--size) * var(--u));
    line-height: 1;
  }

  .long {
    --slot: 62;
    --size: 84;
    --dot: 16;
  }

  .slot {
    display: grid;
    place-items: center;
    width: calc(var(--slot) * var(--u));
  }

  .slot > * {
    grid-area: 1 / 1;
  }

  .apart {
    margin-left: calc(var(--slot) * 0.32 * var(--u));
  }

  i {
    width: calc(var(--dot) * var(--u));
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--ink);
    opacity: 0.32;
    transition:
      opacity 0.2s ease,
      background 0.2s ease;
  }

  .next {
    background: var(--accent);
    opacity: 1;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .slots {
    --slot: 42;
    --size: 50;
    --dot: 11;

    gap: calc(5 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .long {
    --slot: 28;
    --size: 34;
    --dot: 9;
  }
</style>
