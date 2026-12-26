<script lang="ts">
  import type { Deck } from '@sudoku/model';

  import Icon from '../../../components/Icon.svelte';
  import type { IconName } from '../../../components/icons';
  import { rise } from '../../../components/transitions';
  import { BOOSTS, HAZARDS, RESCUE, powersText as text } from '../../../text/powers';

  interface Props {
    deck: Deck;
    isRescue: boolean;
    detailed?: boolean;
  }

  let { deck, isRescue, detailed = false }: Props = $props();

  const groups = $derived([
    {
      title: text.hazards,
      isHarm: true,
      cards: deck.hazards.map((hazard) => ({ icon: hazard as IconName, ...HAZARDS[hazard] })),
    },
    {
      title: text.boosts,
      isHarm: false,
      cards: deck.boosts.map((boost) => ({
        icon: boost as IconName,
        ...(isRescue && boost === 'counterattack' ? RESCUE : BOOSTS[boost]),
      })),
    },
  ]);
</script>

<div class={['cards', { detailed }]}>
  {#each groups as { title, isHarm, cards }, row (title)}
    <section class={{ harm: isHarm }}>
      <h3>{title}</h3>
      <ul>
        {#each cards as { icon, name, detail }, index (icon)}
          <li in:rise|global={{ delay: 200 + (row * 3 + index) * 110 }}>
            <i><Icon name={icon} size={detailed ? 24 : 34} /></i>
            <span>
              <strong>{name}</strong>{#if detailed}<small>{detail}</small>{/if}
            </span>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</div>

<style>
  .cards {
    --tone: var(--mine);

    display: grid;
    gap: calc(22 * var(--u));
    padding: calc(24 * var(--u)) calc(16 * var(--u));
    border-radius: calc(38 * var(--u));
    background: var(--sheet);
  }

  .harm {
    --tone: var(--wrong);
  }

  h3 {
    margin: 0 0 calc(10 * var(--u));
    font-size: max(12px, calc(18 * var(--u)));
    font-weight: 500;
    line-height: 1.2;
    text-align: center;
    color: var(--soft);
  }

  ul {
    display: grid;
    grid-template-columns: repeat(3, calc(150 * var(--u)));
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: grid;
    justify-items: center;
    gap: calc(8 * var(--u));
    text-align: center;
  }

  i {
    display: grid;
    flex: none;
    place-items: center;
    width: calc(62 * var(--u));
    height: calc(62 * var(--u));
    border-radius: 50%;
    background: color-mix(in srgb, var(--tone) 20%, transparent);
    color: var(--tone);
  }

  strong {
    font-size: max(12px, calc(19 * var(--u)));
    font-weight: 550;
    color: var(--ink);
  }

  .detailed {
    gap: calc(20 * var(--u));
    padding: calc(4 * var(--u)) calc(14 * var(--u)) calc(8 * var(--u));
    background: none;

    h3 {
      font-size: max(13px, calc(16 * var(--u)));
      text-align: left;
    }

    ul {
      grid-template-columns: minmax(0, 1fr);
      gap: calc(12 * var(--u));
    }

    li {
      display: flex;
      align-items: center;
      gap: calc(14 * var(--u));
      text-align: left;
    }

    i {
      width: max(38px, calc(46 * var(--u)));
      height: max(38px, calc(46 * var(--u)));
    }

    strong {
      font-size: max(15px, calc(19 * var(--u)));
    }

    small {
      display: block;
      font-size: max(13px, calc(16 * var(--u)));
      line-height: 1.3;
      color: var(--soft);
      text-wrap: pretty;
    }
  }

  :global([data-layout~='phone']) .detailed {
    strong {
      font-size: max(16px, calc(22 * var(--u)));
    }

    small {
      font-size: max(13px, calc(18 * var(--u)));
    }
  }
</style>
