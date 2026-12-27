<script lang="ts">
  import { untrack } from 'svelte';

  import Figures from '../../components/Figures.svelte';
  import Icon from '../../components/Icon.svelte';
  import { layout } from '../../layout/layout.svelte';

  interface Props {
    titles: string[];
    last: number | null;
    onopen: (section: number) => void;
  }

  let { titles, last, onopen }: Props = $props();

  const size = $derived(layout.isStacked ? (layout.isTall ? 34 : 29) : layout.isTurned ? 24 : 46);

  function comeBack(list: HTMLElement) {
    if (last !== null) list.querySelectorAll('button')[last]?.focus();
  }
</script>

<ol {@attach (list) => untrack(() => comeBack(list))}>
  {#each titles as title, index (index)}
    <li>
      <button onclick={() => onopen(index)}>
        <i>
          <Figures
            figures={[{ glyph: String(index + 1), ink: index % 2 ? 'blue' : 'navy' }]}
            {size}
            still
          />
        </i>
        <span>{title}</span>
        <Icon name="forward" size={24} />
      </button>
    </li>
  {/each}
</ol>

<style>
  ol {
    position: absolute;
    top: calc(104 * var(--u));
    right: calc(56 * var(--u));
    left: calc(520 * var(--u));
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li:not(:last-child) {
    border-bottom: 1px solid var(--rule);
  }

  button {
    display: flex;
    align-items: center;
    width: 100%;
    height: calc(82 * var(--u));
    font-size: max(16px, calc(26 * var(--u)));
    line-height: 1.2;
    text-align: left;
  }

  i {
    flex: none;
    width: calc(76 * var(--u));
  }

  span {
    transition: translate 0.3s var(--glide);
  }

  button > :global(svg) {
    flex: none;
    margin-left: auto;
    color: var(--soft);
  }

  @media (hover: hover) {
    button:hover span {
      translate: calc(6 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) ol {
    position: static;
    min-height: 0;
    margin: auto 0;
    overflow-y: auto;
    scrollbar-width: none;

    & button {
      height: max(44px, calc(55 * var(--u)));
      font-size: max(16px, calc(19 * var(--u)));
    }

    & i {
      width: calc(48 * var(--u));
    }
  }

  :global([data-layout='tall']) ol {
    & button {
      height: calc(64 * var(--u));
      font-size: calc(21 * var(--u));
    }

    & i {
      width: calc(60 * var(--u));
    }
  }

  :global([data-layout~='turned']) ol {
    position: static;
    display: grid;
    grid-template-rows: repeat(5, minmax(0, 1fr));
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-flow: column;
    column-gap: calc(40 * var(--u));
    height: 100%;
    max-height: max(200px, calc(232 * var(--u)));
    margin: auto 0;

    & li:nth-child(5) {
      border-bottom: 0;
    }

    & button {
      height: 100%;
      font-size: max(15px, calc(17 * var(--u)));
    }

    & i {
      width: calc(44 * var(--u));
    }
  }
</style>
