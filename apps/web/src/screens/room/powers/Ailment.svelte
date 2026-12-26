<script lang="ts">
  import type { Snippet } from 'svelte';

  import type { PlayerId } from '@sudoku/model';

  import Icon from '../../../components/Icon.svelte';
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
    <Icon name={ailment} size={18} />
  </i>
{:else}
  {@render children?.()}
{/if}

<style>
  i {
    display: grid;
    place-items: center;
    width: max(24px, calc(34 * var(--u)));
    height: max(24px, calc(34 * var(--u)));
    border-radius: 50%;
    background: var(--fill);
    color: var(--on);
  }

  .inline {
    display: inline-grid;
    width: 1.3em;
    height: 1.3em;
    vertical-align: top;
    background: none;
    color: inherit;
  }
</style>
