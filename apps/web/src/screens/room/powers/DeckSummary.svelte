<script lang="ts">
  import type { Deck } from '@sudoku/model';

  import { powersText as text } from '../../../text';
  import DeckList from './DeckList.svelte';

  let { deck, isRescue, intro }: { deck: Deck; isRescue: boolean; intro?: string } = $props();
</script>

<div class="summary">
  {#if intro}<p>{intro}</p>{/if}
  <DeckList {deck} {isRescue} detailed />
  <p>{text.rules}</p>
</div>

<style>
  .summary {
    display: grid;
    gap: calc(22 * var(--u));
  }

  p {
    margin: 0;
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .summary {
    gap: calc(14 * var(--u));
    padding: 0 calc(14 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) p {
    font-size: max(13px, calc(14.5 * var(--u)));
  }
</style>
