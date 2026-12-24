<script lang="ts">
  import { CODE_LENGTH } from '@sudoku/model';

  interface Props {
    code: string;
    length?: number;
    round?: boolean;
    grouped?: boolean;
  }

  let { code, length = CODE_LENGTH, round = false, grouped = false }: Props = $props();

  const slots = $derived(Array.from({ length }, (_, slot) => slot));
</script>

<span class={['slots', { round, grouped }]}>
  {#each slots as slot (slot)}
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

  .grouped {
    gap: 0.2em;
  }

  .grouped .slot:nth-child(3n + 4) {
    margin-left: 0.36em;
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
