<script lang="ts">
  import type { Level } from '@sudoku/model';

  import Lens from '../../components/Lens.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { LEVELS, text } from '../../text';
  import type { Pick } from './row';

  interface Props {
    chosen: Pick;
    halfway: ReadonlySet<Level>;
    onpick: (level: Level) => void;
  }

  const ITEMS = Object.keys(LEVELS) as Level[];

  let { chosen, halfway, onpick }: Props = $props();
</script>

<div class="levels" role="group" aria-label={text.levels}>
  {#if layout.name !== 'wide'}
    <Lens at={chosen === 'daily' ? -1 : ITEMS.indexOf(chosen)} />
  {/if}
  {#each ITEMS as level (level)}
    <button
      class={{ halfway: halfway.has(level) }}
      aria-pressed={level === chosen}
      aria-label={halfway.has(level) ? text.halfway(LEVELS[level]) : LEVELS[level]}
      style:--letters={LEVELS[level].length}
      onclick={() => onpick(level)}
    >
      <span>{LEVELS[level]}</span>
    </button>
  {/each}
</div>

<style>
  .levels {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    margin: 0 0 calc(14 * var(--u)) calc(4 * var(--u));
  }

  button {
    --shrunk: 0.375;

    display: flex;
    align-items: center;
    width: calc((var(--letters) * 14 + 20) * var(--u));
    min-width: 48px;
    height: max(38px, calc(47 * var(--u)));
    padding: 0 calc(8 * var(--u));
    color: var(--soft);
    font-size: calc(64 * var(--u));
    line-height: 1;
    white-space: nowrap;
    transition:
      color 0.3s ease,
      height 0.5s var(--settle);
  }

  span {
    flex: none;
    transform: scale(var(--shrunk));
    transform-origin: 0 50%;
    transition:
      transform 0.5s var(--settle),
      font-weight 0.5s var(--settle),
      letter-spacing 0.5s var(--settle);
  }

  .halfway span::after {
    content: '';
    display: inline-block;
    width: 0.38em;
    height: 0.38em;
    margin-left: 0.4em;
    border-radius: 50%;
    background: var(--accent);
    vertical-align: 0.12em;
    transition: opacity 0.25s ease;
  }

  .halfway[aria-pressed='true'] span::after {
    opacity: 0;
  }

  [aria-pressed='true'] {
    height: calc(84 * var(--u));
    color: var(--ink);
  }

  [aria-pressed='true'] span {
    --part: title;

    font-weight: 300;
    letter-spacing: -0.05em;
    transform: translateX(-0.05em);
  }

  @media (max-width: 1040px), (max-height: 650px) {
    button {
      --shrunk: 0.46;
    }
  }

  @media (hover: hover) {
    button:hover {
      color: var(--ink);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .levels {
      --lens: var(--raised);
      --lens-round: calc(26 * var(--u));
      --lens-shadow: 0 calc(2 * var(--u)) calc(8 * var(--u)) var(--shade);

      isolation: isolate;
      position: relative;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: calc(4 * var(--u));
      margin: 0;
      padding: calc(5 * var(--u));
      border-radius: calc(31 * var(--u));
      background: var(--chip);
    }

    button,
    [aria-pressed='true'] {
      justify-content: center;
      width: auto;
      min-width: 0;
      height: max(44px, calc(52 * var(--u)));
      padding: 0;
      border-radius: calc(26 * var(--u));
      font-size: max(14px, calc(17 * var(--u)));
    }

    span,
    [aria-pressed='true'] span {
      letter-spacing: normal;
      transform: none;
    }

    [aria-pressed='true'] span {
      font-weight: 550;
    }

    .halfway[aria-pressed='true'] span::after {
      display: none;
    }
  }
</style>
