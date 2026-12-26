<script lang="ts">
  import Icon from '../../../components/Icon.svelte';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { powersText as text } from '../../../text/powers';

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
    {#each arsenal.targets as { player, name, tint, detail, isReachable } (player)}
      <li style:--tint={tint}>
        <button disabled={!isReachable} onclick={() => pick(player)}>
          <strong>{name}</strong>
          {#if detail}<small>{detail}</small>{/if}
          {#if isReachable}<Icon name="chevron" size={22} />{/if}
        </button>
      </li>
    {/each}
  </ul>
{:else}
  <p>{isRescue ? text.nobodyToHelp : text.nobody}</p>
{/if}

<style>
  ul {
    max-height: min(calc(560 * var(--u)), 66dvh);
    margin: 0;
    padding: 0;
    overflow: hidden auto;
    overscroll-behavior: contain;
    list-style: none;
    scrollbar-width: thin;
    scrollbar-color: var(--rule) transparent;
  }

  button {
    display: flex;
    align-items: center;
    gap: calc(12 * var(--u));
    width: 100%;
    min-height: max(46px, calc(56 * var(--u)));
    padding: 0 calc(14 * var(--u));
    border-radius: calc(22 * var(--u));
    text-align: left;
    transition: background 0.2s ease;
  }

  button:disabled {
    opacity: 0.5;
  }

  button > :global(svg) {
    flex: none;
    rotate: -90deg;
    color: var(--soft);
  }

  strong {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: max(16px, calc(21 * var(--u)));
    font-weight: 600;
    color: var(--tint);
  }

  small {
    font-size: max(13px, calc(16 * var(--u)));
    text-align: right;
    color: var(--soft);
  }

  p {
    margin: calc(4 * var(--u)) calc(14 * var(--u)) calc(14 * var(--u));
    font-size: max(14px, calc(18 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
    text-wrap: pretty;
  }

  @media (hover: hover) {
    button:enabled:hover {
      background: var(--chip);
    }
  }

  :global([data-layout~='phone']) {
    ul {
      max-height: calc(100dvh - 150 * var(--u));
      padding: 0 calc(8 * var(--u));
    }

    p {
      margin-inline: calc(22 * var(--u));
      font-size: max(15px, calc(21 * var(--u)));
    }
  }
</style>
