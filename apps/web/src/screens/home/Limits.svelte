<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import Lens from '../../components/Lens.svelte';
  import { MISTAKE_LIMITS, type MistakeLimit } from '../../solo/preferences.svelte';
  import { text } from '../../text';

  interface Props {
    limit: MistakeLimit;
    isFixed: boolean;
    onpick: (limit: MistakeLimit) => void;
  }

  let { limit, isFixed, onpick }: Props = $props();
</script>

<div class="limits" role="group" aria-label={text.mistakeLimit}>
  <Lens at={MISTAKE_LIMITS.indexOf(limit)} />
  <span data-tip={text.mistakeLimit}><Icon name="mistake" size={25} /></span>
  {#each MISTAKE_LIMITS as each (each)}
    <button
      aria-pressed={each === limit}
      aria-label={text.limit(each)}
      disabled={isFixed && each !== limit}
      onclick={() => onpick(each)}
    >
      {#if each === null}<Icon name="endless" size={25} />{:else}{each}{/if}
    </button>
  {/each}
</div>

<style>
  .limits {
    --lens: var(--chip);

    isolation: isolate;
    position: relative;
    display: flex;
    align-items: center;
    margin-left: calc(12 * var(--u));
    color: var(--soft);
    font-size: max(15px, calc(20 * var(--u)));
  }

  span {
    margin-right: calc(4 * var(--u));
  }

  button {
    display: grid;
    place-items: center;
    width: max(44px, calc(48 * var(--u)));
    height: max(44px, calc(48 * var(--u)));
    border-radius: 50%;
    transition:
      color 0.2s ease,
      opacity 0.2s ease;
  }

  button:disabled {
    opacity: 0.4;
  }

  [aria-pressed='true'] {
    color: var(--ink);
    font-weight: 600;
  }

  @media (hover: hover) {
    button:enabled:hover {
      color: var(--ink);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .limits {
    justify-content: space-between;
    margin: 0;
    padding-left: calc(8 * var(--u));
    font-size: max(15px, calc(17 * var(--u)));
  }
</style>
