<script lang="ts">
  import PersonRow from '../../../components/PersonRow.svelte';
  import PowerImage from '../../../components/PowerImage.svelte';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { powersText as text } from '../../../text';

  interface Props {
    room: Room;
    arsenal: Arsenal;
    isRescue: boolean;
    onpick: () => void;
  }

  let { room, arsenal, isRescue, onpick }: Props = $props();

  const numberOf = (player: number) => room.players.findIndex(({ id }) => id === player) + 1;

  function pick(player: number) {
    arsenal.aim(player);
    onpick();
  }
</script>

{#if arsenal.held}
  <div class="power">
    <PowerImage name={arsenal.held} />
    <p>{arsenal.describe(arsenal.held).detail}</p>
  </div>
{/if}

{#if arsenal.targets.some(({ isReachable }) => isReachable)}
  <ul>
    {#each arsenal.targets as { player, name, color, detail, isReachable } (player)}
      <li>
        <button disabled={!isReachable} onclick={() => pick(player)}>
          <PersonRow
            glyph={String(numberOf(player))}
            look={isReachable ? undefined : 'faint'}
            {color}
            {name}
            {detail}
          />
        </button>
      </li>
    {/each}
  </ul>
{:else}
  <p class="nobody">{isRescue ? text.nobodyToHelp : text.nobody}</p>
{/if}

<style>
  .power {
    display: flex;
    flex: none;
    gap: calc(16 * var(--u));
    align-items: center;
    margin-bottom: calc(18 * var(--u));

    --power: calc(96 * var(--u));
  }

  .power > :global(img) {
    flex: none;
  }

  p {
    margin: 0;
    font-size: max(15px, calc(21 * var(--u)));
    line-height: 1.35;
    text-wrap: pretty;
  }

  .nobody {
    color: var(--soft);
  }

  ul {
    --row: calc(86 * var(--u));

    margin: 0;
    padding: 0;
    list-style: none;
  }

  li:not(:last-child) {
    border-bottom: 1px solid var(--rule);
  }

  button {
    display: block;
    width: 100%;
    transition: translate 0.3s var(--settle);
  }

  button:disabled {
    color: var(--soft);
  }

  @media (hover: hover) {
    button:enabled:hover {
      translate: calc(5 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    ul {
      --row: calc(74 * var(--u));
    }

    p {
      font-size: max(15px, calc(17 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .power {
      --power: calc(64 * var(--u));

      margin-bottom: calc(8 * var(--u));
    }

    ul {
      --row: calc(56 * var(--u));

      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: calc(28 * var(--u));
    }
  }
</style>
