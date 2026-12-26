<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  import type { Arsenal } from '../../../room/arsenal.svelte';
  import Strip from '../../../ropes/Strip.svelte';
  import { numeral, text } from '../../../text';
  import Ailment from '../powers/Ailment.svelte';
  import type { RivalSide } from './side';

  const SHORTEST = 0.24;

  interface Props {
    sides: RivalSide[];
    arsenal: Arsenal | null;
    onpick?: (side: RivalSide) => void;
  }

  let { sides, arsenal, onpick }: Props = $props();
</script>

<ul aria-label={text.standings}>
  {#each sides as side (side.id)}
    <li
      class={{ away: side.isAway }}
      data-players={side.players.join(' ')}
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
        <span class="value">
          <Ailment {arsenal} players={side.players}>{side.note || numeral(side.points)}</Ailment>
        </span>
      </svelte:element>
      <div class="rope">
        <div class="end" style:--reach="{(SHORTEST + (1 - SHORTEST) * side.share) * 100}%">
          <Strip color={side.color} />
        </div>
      </div>
    </li>
  {/each}
</ul>

<style>
  ul {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    height: 100%;
    margin: 0 calc(640 * var(--u) - 50vw) 0 0;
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
    width: calc(156 * var(--u));
    text-align: right;
    line-height: 1.25;
  }

  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: calc(26 * var(--u));
  }

  .value {
    font-size: calc(26 * var(--u));
    font-variant-numeric: tabular-nums;
  }

  .rope {
    position: relative;
    height: calc(46 * var(--u));
    margin-top: calc(4 * var(--u));
  }

  .end {
    position: absolute;
    top: 0;
    left: calc(100% - var(--reach));
    transition: left 0.6s var(--glide);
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
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-content: center;
      gap: calc(4 * var(--u)) calc(24 * var(--u));
      width: calc(100% + 16 * var(--u));
      height: auto;
      margin: 0 calc(-16 * var(--u)) 0 0;
    }

    .row {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: calc(8 * var(--u));
      width: 100%;
      padding: 0 calc(14 * var(--u));
      text-align: left;
    }

    .name,
    .value {
      font-size: max(13px, calc(17 * var(--u)));
    }

    .rope {
      height: calc(19 * var(--u));
      margin: 0;
    }

    .end > :global(div) {
      width: calc(230 * var(--u));
    }

    li:nth-child(odd) .end {
      right: calc(100% - var(--reach));
      left: auto;
      transform: scaleX(-1);
    }
  }
</style>
