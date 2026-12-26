<script lang="ts">
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  import RivalRope from '../../../components/RivalRope.svelte';
  import { layout } from '../../../layout/layout.svelte';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import Strip from '../../../ropes/Strip.svelte';
  import { text } from '../../../text';
  import Ailment from '../powers/Ailment.svelte';
  import type { RivalSide } from './side';

  interface Props {
    sides: RivalSide[];
    nextOut: number | null;
    detailOf: (side: RivalSide) => string;
    arsenal: Arsenal | null;
    onpick: (side: RivalSide) => void;
  }

  let { sides, nextOut, detailOf, arsenal, onpick }: Props = $props();

  const isSmall = $derived(sides.length > 1);
</script>

<ul class={{ small: isSmall, full: sides.length > 3 }} aria-label={text.rivals}>
  {#each sides as side (side.id)}
    <li data-players={side.players.join(' ')} animate:flip={{ duration: 420, easing: cubicOut }}>
      {#if side.id === nextOut}
        <div class="cut" aria-hidden="true">
          {#if !layout.isStacked}<Strip color={0} />{/if}
        </div>
      {/if}
      <button onclick={() => onpick(side)}>
        <RivalRope
          color={side.color}
          name={side.name}
          loose={side.loose}
          detail={side.note || detailOf(side)}
          faded={side.isAway}
          small={isSmall}
        />
        <Ailment {arsenal} players={side.players} />
      </button>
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
    position: relative;
  }

  button {
    position: relative;
    display: block;
    width: 100%;
  }

  button > :global(i) {
    position: absolute;
    top: calc(36 * var(--u));
    right: calc(24 * var(--u));
  }

  .full {
    --rope: calc(142 * var(--u));
  }

  .cut {
    position: absolute;
    bottom: calc(100% + var(--space, 0px));
    left: calc(-12 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    ul {
      --free: calc(1.4 * (100cqh - max(46px, 52 * var(--u))));
      --rope: min(calc(72 * var(--u)), var(--free));

      flex-direction: row;
      justify-content: flex-end;
      height: auto;
    }

    .full {
      --rope: min(calc(58 * var(--u)), var(--free));
    }

    li {
      width: calc(74 * var(--u));
    }

    ul:not(.small) li {
      width: calc(206 * var(--u));
    }

    .full li {
      width: calc(57 * var(--u));
    }

    button::after {
      content: '';
      position: absolute;
      inset: min(0px, calc(50% - 22px)) 0;
    }

    button > :global(i) {
      top: calc(8 * var(--u));
      right: calc(8 * var(--u));
    }

    .cut {
      top: 0;
      bottom: 0;
      left: calc(-2 * var(--u));
      width: calc(4 * var(--u));
      border-radius: 999px;
      background: var(--coral);
    }
  }
</style>
