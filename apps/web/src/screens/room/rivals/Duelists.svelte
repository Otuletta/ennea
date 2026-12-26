<script lang="ts">
  import { layout } from '../../../layout/layout.svelte';
  import type { Match } from '../../../room/match.svelte';
  import { numeral } from '../../../text';
  import Ailment from '../powers/Ailment.svelte';
  import DuelRope from './DuelRope.svelte';
  import type { RivalSide } from './side';

  interface Props {
    match: Match;
    sides: RivalSide[];
    onpick?: (side: RivalSide) => void;
  }

  let { match, sides, onpick }: Props = $props();

  const isWide = $derived(layout.name === 'wide');
  const ordered = $derived(
    sides.toSorted((a, b) => (Number(a.isMine) - Number(b.isMine)) * (isWide ? 1 : -1)),
  );
</script>

{#if !isWide}<div class="strip"><DuelRope {match} /></div>{/if}

<div class="sides">
  {#each ordered as side (side.id)}
    <svelte:element
      this={onpick && !side.isMine ? 'button' : 'div'}
      class={['side', { mine: side.isMine }]}
      role={onpick && !side.isMine ? undefined : 'presentation'}
      data-players={side.players.join(' ')}
      onclick={onpick && !side.isMine ? () => onpick(side) : undefined}
    >
      <span class="name">{side.name}</span>
      <span class="value">
        <Ailment arsenal={match.arsenal} players={side.players}>
          {side.note || numeral(side.points)}
        </Ailment>
      </span>
    </svelte:element>
  {/each}
</div>

<style>
  .strip {
    position: absolute;
    inset: 0;
    margin: 0 calc(-16 * var(--u)) 0 calc(-10 * var(--u));
    overflow: hidden;
    pointer-events: none;
  }

  .sides {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: flex-start;
    height: 100%;
  }

  .side {
    display: grid;
    max-width: calc(130 * var(--u));
    text-align: left;
    font-size: calc(28 * var(--u));
    line-height: 1.25;
  }

  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .value {
    font-variant-numeric: tabular-nums;
  }

  @media (hover: hover) {
    button.side:hover .name {
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 0.25em;
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .sides {
      position: absolute;
      top: calc(4 * var(--u));
      left: calc(6 * var(--u));
      flex-direction: row;
      width: 100%;
      height: auto;
    }

    .side {
      display: flex;
      gap: 0.5em;
      min-width: 0;
      max-width: 32%;
      font-size: max(13px, calc(17 * var(--u)));
    }

    .side:not(.mine) {
      flex-direction: row-reverse;
    }
  }

  :global([data-layout~='turned']) {
    .strip {
      top: auto;
      bottom: calc(100% + 4 * var(--u));
      left: calc(-50vw + 372 * var(--u));
      height: calc(136 * var(--u));
      margin: 0;
      mask-image: linear-gradient(to right, #000 74%, transparent);
    }

    .sides {
      width: calc(162 * var(--u));
      height: auto;
    }

    .side {
      display: flex;
      justify-content: space-between;
      width: 100%;
      max-width: none;
      font-size: max(12px, calc(15 * var(--u)));
    }
  }
</style>
