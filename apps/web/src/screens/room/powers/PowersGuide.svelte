<script lang="ts">
  import type { Boost, Deck, Hazard } from '@sudoku/model';

  import { Edges } from '../../../components/edges.svelte';
  import { BOOSTS, HAZARDS, powersText as text } from '../../../text';
  import RoomPanel from '../RoomPanel.svelte';
  import DeckSummary from './DeckSummary.svelte';

  let { isRescue, onclose }: { isRescue: boolean; onclose: () => void } = $props();

  const everything: Deck = {
    hazards: Object.keys(HAZARDS) as Hazard[],
    boosts: Object.keys(BOOSTS) as Boost[],
  };
  const edges = new Edges();
</script>

<RoomPanel title={text.powers} step="guide" {onclose}>
  <div class={['guide', { above: edges.hasAbove, below: edges.hasBelow }]} {@attach edges.follow}>
    <DeckSummary deck={everything} {isRescue} intro={text.drawn} />
  </div>
</RoomPanel>

<style>
  .guide {
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    mask-image: linear-gradient(
      to bottom,
      transparent,
      #000 var(--upper, 0px),
      #000 calc(100% - var(--lower, 0px)),
      transparent
    );
  }

  .above {
    --upper: calc(40 * var(--u));
  }

  .below {
    --lower: calc(40 * var(--u));
  }
</style>
