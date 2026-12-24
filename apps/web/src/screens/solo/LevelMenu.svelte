<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { rise } from '../../components/transitions';
  import type { Level } from '../../engine';
  import type { SoloGame } from '../../solo/solo-game.svelte';
  import { LEVELS, text } from '../../text/es';

  let { game }: { game: SoloGame } = $props();

  let open = $state(false);
  let menu: HTMLElement;
  let trigger: HTMLButtonElement;

  const levels = Object.entries(LEVELS) as [Level, string][];

  function choose(level: Level) {
    open = false;
    game.start(level);
  }

  function closeFromOutside(event: PointerEvent) {
    if (open && !menu.contains(event.target as Node)) open = false;
  }

  function handleKey(event: KeyboardEvent) {
    if (!open) return;
    event.stopPropagation();

    if (event.key === 'Escape') {
      open = false;
      trigger.focus();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const buttons = [...menu.querySelectorAll('button')];
      const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = current + (event.key === 'ArrowDown' ? 1 : -1);
      buttons.at(next % buttons.length)?.focus();
    }
  }
</script>

<svelte:window onpointerdown={closeFromOutside} />

<div class="menu" bind:this={menu} onkeydown={handleKey} role="presentation">
  <h1>
    <button
      class={['trigger', { open }]}
      bind:this={trigger}
      aria-expanded={open}
      aria-label="{LEVELS[game.view.level]}. {text.newGame}"
      onclick={() => (open = !open)}
    >
      {LEVELS[game.view.level]}<Icon name="chevron" size={22} />
    </button>
  </h1>

  {#if open}
    <div class="sheet" transition:rise={{ duration: 220 }}>
      <h2>{text.newGame}</h2>
      {#if game.hasProgress}<p>{text.losesProgress}</p>{/if}
      <ul>
        {#each levels as [level, name] (level)}
          <li>
            <button aria-current={level === game.view.level} onclick={() => choose(level)}>
              {name}
            </button>
          </li>
        {/each}
      </ul>
    </div>
  {/if}
</div>

<style>
  .menu {
    position: relative;
    width: max-content;
  }

  h1 {
    margin: 0;
    font: inherit;
  }

  .trigger {
    display: flex;
    align-items: center;
    gap: calc(4 * var(--u));
    min-height: max(36px, calc(44 * var(--u)));
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 500;
    color: var(--soft);
    transition: color 0.2s ease;
  }

  .trigger:hover,
  .open {
    color: var(--ink);
  }

  .trigger :global(svg) {
    transition: transform 0.3s var(--glide);
  }

  .open :global(svg) {
    transform: rotate(180deg);
  }

  .sheet {
    position: absolute;
    z-index: 2;
    top: 100%;
    left: calc(-20 * var(--u));
    width: max(210px, calc(260 * var(--u)));
    padding: calc(18 * var(--u)) calc(10 * var(--u)) calc(10 * var(--u));
    border-radius: calc(26 * var(--u));
    background: var(--sheet);
    backdrop-filter: blur(20px);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair),
      0 calc(24 * var(--u)) calc(60 * var(--u)) var(--shade);
  }

  h2,
  p {
    margin: 0 calc(14 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
    font-weight: 500;
    line-height: 1.4;
    color: var(--soft);
  }

  p {
    color: var(--wrong);
  }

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

  li button:hover {
    background: var(--chip);
  }

  li button[aria-current='true'] {
    font-weight: 700;
  }
</style>
