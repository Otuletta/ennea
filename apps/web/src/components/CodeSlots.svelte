<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  const SLOTS = Array.from({ length: CODE_LENGTH }, (_, slot) => slot);

  let { code, round = false }: { code: string; round?: boolean } = $props();
</script>

<span class={['slots', { round }]}>
  {#each SLOTS as slot (slot)}
    <span class={['slot', { next: slot === code.length }]}>{code[slot] ?? ''}</span>
  {/each}
</span>

<style>
  .slots {
    display: flex;
    gap: 0.28em;
  }

  .slot {
    display: grid;
    place-items: center;
    width: 1.28em;
    height: 1.86em;
    border-radius: 0.43em;
    background: color-mix(in srgb, currentColor 9%, transparent);
    font-weight: 500;
  }

  .next {
    background: color-mix(in srgb, currentColor 20%, transparent);
  }

  .round .slot {
    width: 1.78em;
    height: 1.78em;
    border-radius: 50%;
  }

  .round .next {
    background: var(--lens);
  }
</style>
