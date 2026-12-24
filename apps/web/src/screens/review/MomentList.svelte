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

  button:hover {
    background: var(--chip);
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

  @media (max-aspect-ratio: 11/10) {
    ul {
      display: flex;
    }
  }
</style>
