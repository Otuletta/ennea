<script lang="ts">
  import type { Deck } from '@sudoku/model';

  import PowerImage from '../../../components/PowerImage.svelte';
  import { rise } from '../../../components/transitions';
  import { BOOSTS, HAZARDS, powersText as text } from '../../../text';

  let { deck }: { deck: Deck } = $props();

  const groups = $derived([
    { title: text.hazards, cards: deck.hazards.map((key) => ({ key, name: HAZARDS[key].name })) },
    { title: text.boosts, cards: deck.boosts.map((key) => ({ key, name: BOOSTS[key].name })) },
  ]);
</script>

<div>
  {#each groups as { title, cards }, row (title)}
    <section>
      <h3>{title}</h3>
      <ul>
        {#each cards as { key, name }, index (key)}
          <li in:rise|global={{ delay: 160 + (row * 3 + index) * 90, duration: 460 }}>
            <PowerImage name={key} />
            <span>{name}</span>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</div>

<style>
  div {
    --power: calc(104 * var(--u));

    display: flex;
    flex-direction: column;
    gap: calc(26 * var(--u));
  }

  h3 {
    margin: 0 0 calc(8 * var(--u));
    color: var(--soft);
    font-size: max(15px, calc(21 * var(--u)));
    font-weight: 400;
    line-height: 1.3;
  }

  ul {
    display: flex;
    gap: calc(26 * var(--u));
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    flex-direction: column;
    gap: calc(8 * var(--u));
    width: calc(112 * var(--u));
    font-size: max(14px, calc(20 * var(--u)));
    line-height: 1.25;
    white-space: nowrap;
  }

  li > :global(img) {
    margin-left: calc(-6 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    div {
      --power: calc(68 * var(--u));

      gap: calc(22 * var(--u));
    }

    h3 {
      margin-bottom: calc(10 * var(--u));
      font-size: max(14px, calc(16 * var(--u)));
      text-align: center;
    }

    ul {
      gap: 0;
      justify-content: space-around;
    }

    li {
      gap: calc(4 * var(--u));
      align-items: center;
      width: calc(110 * var(--u));
      font-size: max(14px, calc(16 * var(--u)));
    }

    li > :global(img) {
      margin: 0;
    }
  }

  :global([data-layout='tall']) div {
    --power: calc(84 * var(--u));
  }

  :global([data-layout~='turned']) {
    div {
      --power: calc(56 * var(--u));

      gap: calc(10 * var(--u));
    }

    h3 {
      margin-bottom: calc(2 * var(--u));
      font-size: max(12.5px, calc(13.5 * var(--u)));
    }

    ul {
      gap: calc(16 * var(--u));
    }

    li {
      gap: 0;
      width: calc(96 * var(--u));
      font-size: max(12.5px, calc(14 * var(--u)));
    }

    li > :global(img) {
      margin-left: calc(-3 * var(--u));
    }
  }
</style>
