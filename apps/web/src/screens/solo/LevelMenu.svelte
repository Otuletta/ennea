<script lang="ts">
  import Dropdown from '../../components/Dropdown.svelte';
  import LevelChoices from '../../components/LevelChoices.svelte';
  import LimitPicker from '../../components/LimitPicker.svelte';
  import type { Level } from '../../engine';
  import { layout } from '../../layout/layout.svelte';
  import { startGame } from '../../solo/current-game.svelte';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { LEVELS, text } from '../../text';

  let { game }: { game: SoloGame } = $props();

  let open = $state(false);

  const levels = $derived(Object.entries(LEVELS) as [Level, string][]);
  const current = $derived(LEVELS[game.view.level]);

  function choose(level: Level) {
    open = false;
    startGame(level);
  }
</script>

<Dropdown
  bind:open
  isHeading
  shown={current}
  label="{current}. {text.newGame}"
  title={text.newGame}
  warning={game.hasProgress ? text.losesProgress : undefined}
>
  <div class="choice">
    {#if layout.isPhone}
      <div class="levels"><LevelChoices first={game.view.level} onpick={choose} /></div>
    {:else}
      <ul>
        {#each levels as [level, name] (level)}
          <li>
            <button aria-current={level === game.view.level} onclick={() => choose(level)}>
              {name}
            </button>
          </li>
        {/each}
      </ul>
    {/if}
    <div class="limit">
      <span>{text.mistakeLimit}</span>
      <LimitPicker vertical={layout.isTurned} />
    </div>
  </div>
</Dropdown>

<style>
  ul {
    margin: calc(8 * var(--u)) 0 0;
    padding: 0;
    list-style: none;
  }

  li button {
    width: 100%;
    min-height: max(38px, calc(46 * var(--u)));
    padding: 0 calc(14 * var(--u));
    border-radius: calc(16 * var(--u));
    font-size: max(15px, calc(20 * var(--u)));
    text-align: left;
    transition: background 0.15s ease;
  }

  @media (hover: hover) {
    li button:hover {
      background: var(--chip);
    }
  }

  li button[aria-current='true'] {
    font-weight: 700;
  }

  .limit {
    display: grid;
    gap: calc(8 * var(--u));
    margin-top: calc(10 * var(--u));
    padding-top: calc(12 * var(--u));
    border-top: 1px solid var(--hair);
  }

  .limit span {
    margin: 0 calc(14 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
    font-weight: 500;
    color: var(--soft);
  }

  .levels {
    position: relative;
    height: min(calc(504 * var(--u)), 58dvh);
    container-type: size;
  }

  :global([data-layout~='phone']) .limit {
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: calc(12 * var(--u));
    margin: calc(6 * var(--u)) calc(10 * var(--u)) 0;
    padding-top: calc(14 * var(--u));

    span {
      max-width: 5em;
      margin: 0 0 0 calc(12 * var(--u));
      font-size: max(14px, calc(19 * var(--u)));
      line-height: 1.2;
    }
  }

  :global([data-layout~='turned']) {
    .choice {
      display: grid;
      grid-template-columns: minmax(0, 1fr) max(76px, calc(96 * var(--u)));
      gap: calc(10 * var(--u));
      height: 80dvh;
    }

    .levels {
      height: 100%;
    }

    .limit {
      grid-template: auto minmax(0, 1fr) / 100%;
      align-items: stretch;
      margin: 0;
      padding: 0;
      border: 0;

      span {
        max-width: none;
        margin: 0;
        font-size: max(12px, calc(15 * var(--u)));
        text-align: center;
      }
    }
  }
</style>
