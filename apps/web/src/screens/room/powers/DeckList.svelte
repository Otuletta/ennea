<script lang="ts">
  import type { Deck } from '@sudoku/model';

  import Icon from '../../../components/Icon.svelte';
  import type { IconName } from '../../../components/icons';
  import { rise } from '../../../components/transitions';
  import { BOOSTS, HAZARDS, RESCUE, powersText as text } from '../../../text';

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
            <i><Icon name={icon} size={detailed ? 30 : 26} /></i>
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
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: calc(20 * var(--u));
    text-align: left;
  }

  .detailed {
    grid-template-columns: minmax(0, 1fr);
  }

  h3 {
    margin: 0 0 calc(12 * var(--u));
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.3;
    color: var(--soft);
  }

  ul {
    display: grid;
    gap: calc(12 * var(--u));
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    align-items: center;
    gap: calc(8 * var(--u));
    min-width: 0;
  }

  .detailed li {
    align-items: flex-start;
    gap: calc(16 * var(--u));
  }

  i {
    flex: none;
    height: 1lh;
    display: grid;
    place-items: center;
  }

  strong {
    display: block;
    font-weight: inherit;
    font-size: max(13px, calc(20 * var(--u)));
    line-height: 1.25;
  }

  .detailed strong {
    font-size: max(15px, calc(22 * var(--u)));
  }

  small {
    display: block;
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.35;
    color: var(--soft);
    text-wrap: pretty;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .cards {
      gap: calc(14 * var(--u));
    }

    h3 {
      margin-bottom: calc(8 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
    }

    ul {
      gap: calc(8 * var(--u));
    }

    strong,
    .detailed strong {
      font-size: max(15px, calc(18 * var(--u)));
    }

    small {
      font-size: max(13px, calc(14.5 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    .cards {
      grid-template-columns: minmax(0, 1fr);
      gap: calc(10 * var(--u));
    }

    .detailed {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    h3 {
      margin-bottom: calc(4 * var(--u));
      font-size: max(13px, calc(14 * var(--u)));
    }

    ul {
      gap: calc(5 * var(--u));
    }

    strong,
    .detailed strong {
      font-size: max(14px, calc(15.5 * var(--u)));
    }

    small {
      font-size: max(13px, calc(14 * var(--u)));
    }
  }
</style>
