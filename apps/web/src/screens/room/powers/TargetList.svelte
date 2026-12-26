<script lang="ts">
  import Icon from '../../../components/Icon.svelte';
  import PersonRow from '../../../components/PersonRow.svelte';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { powersText as text } from '../../../text';

  interface Props {
    arsenal: Arsenal;
    isRescue: boolean;
    onpick: () => void;
  }

  let { arsenal, isRescue, onpick }: Props = $props();

  function pick(player: number) {
    arsenal.aim(player);
    onpick();
  }
</script>

{#if arsenal.targets.some(({ isReachable }) => isReachable)}
  <ul>
    {#each arsenal.targets as { player, name, color, detail, isReachable } (player)}
      <li>
        <button disabled={!isReachable} onclick={() => pick(player)}>
          <PersonRow {color} {name} {detail}>
            {#if isReachable}<Icon name="forward" size={24} />{/if}
          </PersonRow>
        </button>
      </li>
    {/each}
  </ul>
{:else}
  <p>{isRescue ? text.nobodyToHelp : text.nobody}</p>
{/if}

<style>
  ul {
    --row: calc(74 * var(--u));

    margin: 0;
    padding: 0;
    list-style: none;
  }

  button {
    display: block;
    width: 100%;
    text-align: left;
  }

  button:disabled {
    opacity: 0.55;
  }

  p {
    margin: 0;
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) :is(ul, p) {
    --row: calc(60 * var(--u));

    padding: 0 calc(14 * var(--u));
    font-size: max(15px, calc(17 * var(--u)));
  }
</style>
