<script lang="ts">
  import type { Snippet } from 'svelte';

  import type { PlayerId } from '@sudoku/model';

  import PowerImage from '../../../components/PowerImage.svelte';
  import { land } from '../../../components/transitions';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { AILMENTS } from '../../../text';

  interface Props {
    arsenal: Arsenal | null;
    players: readonly PlayerId[];
    children?: Snippet;
  }

  let { arsenal, players, children }: Props = $props();

  const ailment = $derived(arsenal?.ailmentOf(players));
</script>

{#if ailment}
  <i
    class={{ inline: children }}
    role="img"
    aria-label={AILMENTS[ailment]}
    in:land={{ duration: 420 }}
  >
    <PowerImage name={ailment} />
  </i>
{:else}
  {@render children?.()}
{/if}

<style>
  i {
    --power: max(24px, calc(38 * var(--u)));

    display: block;
    flex: none;
  }

  .inline {
    --power: 1.5em;

    display: inline-block;
    margin: -0.15em 0;
    vertical-align: middle;
  }
</style>
