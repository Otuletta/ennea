<script lang="ts" module>
  import type { Figure } from './lineup';

  export interface Standee extends Figure {
    id: number | string;
    name: string;
    detail: string;
  }
</script>

<script lang="ts">
  import { flip } from 'svelte/animate';

  import { layout } from '../layout/layout.svelte';
  import Figures from './Figures.svelte';

  let { people, label }: { people: readonly Standee[]; label: string } = $props();

  const amount = $derived(people.length);
  const columns = $derived.by(() => {
    if (layout.isStacked) return amount === 4 ? 2 : amount > 9 ? 4 : 3;
    const most = layout.isTurned ? 8 : 6;
    return amount > most ? Math.ceil(amount / 2) : amount;
  });
  const size = $derived.by(() => {
    if (layout.isStacked) return amount > 9 ? 62 : amount > 6 ? 84 : amount > 4 ? 112 : 128;
    if (layout.isTurned) return amount > 8 ? 58 : 118;
    return Math.min(amount > 6 ? 170 : 230, 1000 / columns);
  });
</script>

<ul aria-label={label} style:--columns={columns}>
  {#each people as { id, name, detail, ...figure } (id)}
    <li animate:flip={{ duration: 420 }}>
      <Figures {size} figures={[figure]} />
      <b>{name}</b>
      <small>{detail}</small>
    </li>
  {/each}
</ul>

<style>
  ul {
    position: absolute;
    top: calc(112 * var(--u));
    right: calc(56 * var(--u));
    bottom: calc(190 * var(--u));
    left: calc(520 * var(--u));
    display: flex;
    flex-wrap: wrap;
    align-content: center;
    align-items: flex-end;
    justify-content: center;
    gap: calc(48 * var(--u)) 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: calc(100% / var(--columns));
    padding: 0 calc(8 * var(--u));
    text-align: center;
  }

  b,
  small {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  b {
    margin-top: calc(16 * var(--u));
    font-size: max(16px, calc(25 * var(--u)));
    font-weight: 600;
    line-height: 1.25;
  }

  small {
    margin-top: calc(3 * var(--u));
    color: var(--soft);
    font-size: max(13px, calc(18 * var(--u)));
    line-height: 1.3;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    ul {
      position: static;
      flex: 1;
      gap: calc(26 * var(--u)) 0;
      min-height: 0;
    }

    li {
      padding: 0 calc(4 * var(--u));
    }

    b {
      margin-top: calc(7 * var(--u));
      font-size: max(15px, calc(17 * var(--u)));
    }

    small {
      margin: 0;
      font-size: max(13px, calc(14 * var(--u)));
    }
  }

  :global([data-layout~='turned']) {
    ul {
      position: static;
      flex: 1;
      gap: calc(8 * var(--u)) 0;
      min-height: 0;
    }

    b {
      margin-top: calc(6 * var(--u));
      font-size: max(14px, calc(16 * var(--u)));
    }

    small {
      margin: 0;
      font-size: max(12px, calc(13 * var(--u)));
    }
  }
</style>
