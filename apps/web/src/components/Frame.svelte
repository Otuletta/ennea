<script lang="ts">
  import type { Snippet } from 'svelte';

  import Mark, { type Exit } from './Mark.svelte';

  interface Props {
    exit?: Exit;
    picture?: Snippet;
    corner?: Snippet;
    children?: Snippet;
    actions?: Snippet;
    tall?: boolean;
    grounded?: boolean;
  }

  let {
    exit,
    picture,
    corner,
    children,
    actions,
    tall = false,
    grounded = false,
  }: Props = $props();
</script>

<main class={{ tall, grounded }}>
  {#if picture}<div class="picture">{@render picture()}</div>{/if}
  <div class="column">
    <header>
      <Mark {exit} />
      <div class="corner">{@render corner?.()}</div>
    </header>
    <div class="body">{@render children?.()}</div>
    <div class="actions">{@render actions?.()}</div>
  </div>
</main>

<style>
  main {
    position: relative;
    height: 100dvh;
    overflow: clip;
    container-type: size;
    isolation: isolate;
  }

  .picture {
    --part: picture;

    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .column {
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(50% - 640 * var(--u));
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: calc(1280 * var(--u));
    padding: calc(56 * var(--u)) 0 calc(64 * var(--u));
    pointer-events: none;
  }

  header {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
  }

  header > :global(*),
  .body > :global(*),
  .actions > :global(*) {
    pointer-events: auto;
  }

  .corner {
    --part: corner;

    display: flex;
    align-items: center;
    gap: calc(8 * var(--u));
    margin-right: calc(-14 * var(--u));
  }

  .body {
    --part: body;
  }

  .tall .body {
    flex: 1;
    min-height: 0;
  }

  .grounded .body {
    margin: auto 0 calc(44 * var(--u));
  }

  .actions {
    --part: actions;

    display: flex;
    flex: none;
    flex-wrap: wrap;
    align-items: center;
    gap: calc(12 * var(--u));
    min-height: max(46px, calc(72 * var(--u)));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .column {
      right: calc(24 * var(--u) + env(safe-area-inset-right));
      left: calc(24 * var(--u) + env(safe-area-inset-left));
      justify-content: flex-start;
      width: auto;
      padding: var(--top) 0 calc(var(--bottom) + 4 * var(--u));
    }

    header {
      min-height: max(44px, calc(48 * var(--u)));
    }

    .corner {
      gap: 0;
      margin-right: calc(-10 * var(--u));
    }

    .body {
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: flex-end;
      min-height: 0;
    }

    .grounded .body {
      margin: 0;
    }

    .actions {
      gap: calc(10 * var(--u));
      min-height: 0;
      margin-top: calc(20 * var(--u));
    }

    .actions > :global(button) {
      flex: 1 1 0;
    }

    .actions > :global(button.main) {
      flex-grow: 1.6;
    }

    .actions > :global(button.whole) {
      flex-basis: 100%;
    }

    .actions:empty {
      display: none;
    }
  }

  :global([data-layout='tall']) .column {
    right: calc(40 * var(--u));
    left: calc(40 * var(--u));
  }

  :global([data-layout~='turned']) {
    .grounded .body {
      margin-bottom: calc(14 * var(--u));
    }

    .column {
      left: calc(50% - 372 * var(--u));
      width: calc(744 * var(--u));
      padding: calc(16 * var(--u)) 0 max(calc(20 * var(--u)), env(safe-area-inset-bottom));
    }

    .actions {
      gap: calc(8 * var(--u));
      min-height: max(44px, calc(52 * var(--u)));
    }
  }
</style>
