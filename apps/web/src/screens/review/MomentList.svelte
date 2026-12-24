<script lang="ts" module>
  export interface Moment {
    at: number;
    title: string;
    detail: string;
    open: () => void;
  }
</script>

<script lang="ts">
  import { rise } from '../../components/transitions';

  interface Props {
    title: string;
    moments: Moment[];
    tone: string;
  }

  let { title, moments, tone }: Props = $props();
</script>

<div in:rise style:--tone={tone}>
  <h2>{title}</h2>
  <ul>
    {#each moments as moment, index (index)}
      <li>
        <button onclick={moment.open}>
          <span>{moment.title}</span>
          <small>{moment.detail}</small>
        </button>
      </li>
    {/each}
  </ul>
</div>

<style>
  h2 {
    margin: 0 0 calc(6 * var(--u));
    font-size: inherit;
    font-weight: 500;
  }

  ul {
    margin: 0 calc(-14 * var(--u));
    padding: 0;
    list-style: none;
  }

  button {
    display: block;
    width: 100%;
    padding: calc(9 * var(--u)) calc(14 * var(--u));
    border-radius: calc(18 * var(--u));
    color: var(--ink);
    text-align: left;
    transition: background 0.2s ease;
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip);
    }
  }

  span {
    display: block;
    font-size: max(16px, calc(23 * var(--u)));
    font-weight: 500;
    line-height: 1.25;
  }

  small {
    font-size: max(13px, calc(16 * var(--u)));
    color: var(--tone);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) h2 {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    overflow: hidden;
    clip-path: inset(50%);
  }

  :global([data-layout='tall']) ul {
    display: flex;
  }

  :global([data-layout~='phone']) {
    ul {
      display: flex;
      gap: calc(12 * var(--u));
      margin: 0 calc(-15 * var(--u));
      padding: 0 calc(15 * var(--u));
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scroll-snap-type: x proximity;
      scroll-padding: 0 calc(15 * var(--u));
      scrollbar-width: none;
    }

    li {
      flex: 1 0 calc(50% - 6 * var(--u));
      scroll-snap-align: start;
    }

    button {
      height: 100%;
      min-height: max(48px, calc(66 * var(--u)));
      padding: calc(9 * var(--u)) calc(17 * var(--u));
      border-radius: calc(24 * var(--u));
      background: var(--key-ground);
    }

    span {
      font-size: max(14px, calc(21 * var(--u)));
      font-weight: 600;
      line-height: 1.3;
    }

    small {
      display: block;
      font-size: max(12px, calc(16 * var(--u)));
      line-height: 1.25;
      text-wrap: balance;
    }
  }

  :global([data-layout~='turned']) {
    ul {
      margin: 0;
      padding: 0;
    }

    li {
      flex-basis: 86%;
    }
  }
</style>
