<script lang="ts" module>
  import type { Moment } from '../../replay/moments';

  export interface MomentRow {
    moment: Moment;
    title: string;
    detail: string;
    time: string;
    isCurrent: boolean;
    open: () => void;
  }
</script>

<script lang="ts">
  import { rise } from '../../components/transitions';

  let { title, rows }: { title: string; rows: MomentRow[] } = $props();
</script>

<ul aria-label={title} in:rise>
  {#each rows as { moment, title, detail, time, isCurrent, open } (moment)}
    <li>
      <button
        class={{ current: isCurrent }}
        aria-current={isCurrent ? 'step' : undefined}
        aria-label="{title}, {detail}"
        onclick={open}
      >
        <span>{title}</span>
        <small>{time}</small>
      </button>
    </li>
  {/each}
</ul>

<style>
  ul {
    display: grid;
    gap: calc(4 * var(--u));
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    min-width: 0;
  }

  button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: calc(10 * var(--u));
    width: 100%;
    height: max(44px, calc(56 * var(--u)));
    padding: 0 calc(20 * var(--u));
    border-radius: 999px;
    background: var(--chip);
    font-size: max(14px, calc(23 * var(--u)));
    line-height: 1.2;
    white-space: nowrap;
    transition: background 0.25s ease;
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  small {
    font-size: inherit;
    font-variant-numeric: tabular-nums;
    color: var(--soft);
  }

  .current {
    background: var(--same);
  }

  @media (hover: hover) {
    button:not(.current):hover {
      background: var(--chip-lit);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    ul {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: calc(8 * var(--u));
    }

    li:last-child:nth-child(odd) {
      grid-column: 1 / -1;
    }

    button {
      height: max(44px, calc(48 * var(--u)));
      padding: 0 calc(14 * var(--u));
      font-size: max(13px, calc(15.5 * var(--u)));
    }
  }

  :global([data-layout~='turned']) button {
    height: max(44px, calc(44 * var(--u)));
    padding: 0 calc(12 * var(--u));
    font-size: max(12.5px, calc(14.5 * var(--u)));
  }
</style>
