<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { tintOf } from '../../../ropes/colors';
  import { text } from '../../../text';
  import Ailment from '../powers/Ailment.svelte';
  import type { RivalSide } from './side';

  interface Props {
    sides: RivalSide[];
    most: number;
    arsenal: Arsenal | null;
    onpick?: (side: RivalSide) => void;
  }

  let { sides, most, arsenal, onpick }: Props = $props();
</script>

<ul aria-label={text.standings}>
  {#each sides as side (side.id)}
    <li
      class={{ away: side.isAway }}
      data-players={side.players.join(' ')}
      style:--tint={tintOf(side.color)}
      animate:flip={{ duration: 420, easing: cubicOut }}
    >
      <svelte:element
        this={onpick ? 'button' : 'div'}
        class="row"
        role={onpick ? undefined : 'presentation'}
        disabled={onpick && side.isMine}
        onclick={onpick && (() => onpick(side))}
      >
        <span class="name">{side.name}</span>
        <Ailment {arsenal} players={side.players}>
          <span class="dots" role="img" aria-label={text.blocks(side.blocks)}>
            {#each { length: most }, block (block)}<i class={{ won: block < side.blocks }}
              ></i>{/each}
          </span>
        </Ailment>
      </svelte:element>
    </li>
  {/each}
</ul>

<style>
  ul {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    height: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    transition: opacity 0.4s ease;
  }

  .away {
    opacity: 0.5;
  }

  .row {
    display: grid;
    justify-items: end;
    gap: calc(8 * var(--u));
    width: 100%;
  }

  .name {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: calc(28 * var(--u));
    line-height: 1.2;
  }

  .dots {
    display: flex;
    gap: calc(7 * var(--u));
  }

  i {
    width: calc(25 * var(--u));
    height: calc(25 * var(--u));
    border-radius: 50%;
    box-shadow: inset 0 0 0 calc(2 * var(--u)) var(--tint);
    transition: background 0.5s ease;
  }

  .won {
    background: var(--tint);
  }

  @media (hover: hover) {
    button.row:enabled:hover .name {
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 0.25em;
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    ul {
      display: grid;
      grid-template-columns: repeat(2, calc(96 * var(--u)));
      gap: calc(10 * var(--u)) calc(14 * var(--u));
      height: auto;
    }

    .row {
      justify-items: start;
      gap: calc(5 * var(--u));
      text-align: left;
    }

    .name {
      font-size: max(13px, calc(17 * var(--u)));
    }

    .dots {
      gap: calc(5 * var(--u));
    }

    i {
      width: calc(16 * var(--u));
      height: calc(16 * var(--u));
      box-shadow: inset 0 0 0 max(1px, calc(1.5 * var(--u))) var(--tint);
    }
  }
</style>
