<script lang="ts">
  import type { Snippet } from 'svelte';

  import Logo from '../../components/Logo.svelte';
  import Panel from '../../components/Panel.svelte';
  import { text } from '../../text';
  import AccountCorner from './AccountCorner.svelte';

  interface Props {
    hero?: string;
    status: Snippet;
    beside?: Snippet;
    children?: Snippet;
    deck: Snippet;
    writing?: boolean;
  }

  let { hero, status, beside, children, deck, writing = false }: Props = $props();
</script>

<main class={{ writing }}>
  <div class="frame">
    {#if children}<div class="light" aria-hidden="true"></div>{/if}
    <div class="mark"><Logo /></div>
    <div class="panel">
      <Panel hero={hero ?? text.entrance} size="large" {beside}>{@render status()}</Panel>
    </div>
    <div class="answer">{@render children?.()}</div>
    <div class="deck">{@render deck()}</div>
  </div>
  <div class="corner"><AccountCorner /></div>
</main>

<style>
  main {
    display: grid;
    place-items: center;
    height: 100dvh;
  }

  .frame {
    position: relative;
    width: calc(1440 * var(--u));
    height: calc(900 * var(--u));
  }

  .frame > * {
    position: absolute;
  }

  .light {
    top: calc(-40 * var(--u));
    left: calc(484 * var(--u));
    width: calc(1020 * var(--u));
    height: calc(900 * var(--u));
    background: linear-gradient(
      90deg,
      color-mix(in srgb, var(--mark-accent) 46%, transparent),
      color-mix(in srgb, var(--mark-accent) 11%, transparent) 62%,
      transparent 96%
    );
    clip-path: polygon(0 42.9%, 100% 0, 100% 100%, 0 57.1%);
    transform-origin: left;
    animation: shine 0.9s var(--glide) 0.2s backwards;
  }

  .mark {
    --part: mark;

    top: calc(343 * var(--u));
    left: calc(150 * var(--u));
    width: calc(400 * var(--u));
  }

  .panel {
    --part: panel;

    top: calc(160 * var(--u));
    left: calc(150 * var(--u));
    width: calc(350 * var(--u));
  }

  .answer {
    top: calc(212 * var(--u));
    left: calc(730 * var(--u));
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: calc(560 * var(--u));
    height: calc(396 * var(--u));
  }

  .deck {
    --part: deck;

    top: calc(674 * var(--u));
    left: calc(730 * var(--u));
  }

  .corner {
    --part: corner;

    position: absolute;
    top: calc(40 * var(--u));
    right: calc(64 * var(--u));
    display: flex;
    gap: calc(8 * var(--u));
  }

  @keyframes shine {
    from {
      opacity: 0;
      transform: scale(0.3);
    }
  }

  :global([data-layout='tall']) {
    .frame {
      width: calc(684 * var(--u));
      height: calc(1160 * var(--u));
    }

    .light {
      top: calc(360 * var(--u));
      left: calc(-310 * var(--u));
      width: calc(1120 * var(--u));
      height: calc(900 * var(--u));
      background: linear-gradient(
        color-mix(in srgb, var(--mark-accent) 46%, transparent),
        color-mix(in srgb, var(--mark-accent) 11%, transparent) 62%,
        transparent 96%
      );
      clip-path: polygon(45.7% 0, 54.3% 0, 100% 100%, 0 100%);
      transform-origin: top;
    }

    .mark {
      top: calc(310 * var(--u));
      left: 0;
      width: calc(300 * var(--u));
    }

    .panel {
      top: 0;
      left: 0;
      width: 100%;
    }

    .answer {
      top: calc(660 * var(--u));
      left: 0;
      width: 100%;
    }

    .deck {
      top: calc(1090 * var(--u));
      left: 0;
    }

    .corner {
      top: calc(24 * var(--u));
      right: calc(28 * var(--u));
    }
  }

  :global([data-layout~='phone']) {
    main {
      --logo: min(calc(290 * var(--u)), calc(100dvh - var(--top) - var(--bottom) - 640 * var(--u)));
      --drop: calc(70 * var(--u));
      --dot-x: calc(var(--left) + 15 * var(--u) + 0.834 * var(--logo));
      --dot-y: calc(var(--top) + var(--drop) + 0.166 * var(--logo));
      --dot: calc(0.166 * var(--logo));

      place-items: stretch;
      user-select: none;
      -webkit-user-select: none;
    }

    .writing {
      --logo: calc(104 * var(--u));
      --drop: calc(8 * var(--u));
    }

    .frame {
      display: grid;
      width: auto;
      height: 100dvh;
      padding: var(--top) var(--right) var(--bottom) var(--left);
    }

    .frame > :not(.light) {
      position: relative;
      inset: auto;
      width: auto;
      height: auto;
    }

    .frame > .mark {
      width: var(--logo);
      margin: var(--drop) 0 0 calc(15 * var(--u));
    }

    .light {
      inset: 0;
      width: auto;
      height: auto;
      transform-origin: var(--dot-x) var(--dot-y);
    }

    .panel {
      margin-top: calc(-40 * var(--u));
    }

    .corner {
      top: var(--top);
      right: var(--right);
      gap: 0;
    }
  }

  :global([data-layout~='upright']) {
    .frame {
      grid-template: auto auto auto minmax(0, 1fr) / minmax(0, 1fr);
    }

    .light {
      --end: 100%;

      background: linear-gradient(
        transparent var(--dot-y),
        color-mix(in srgb, var(--mark-accent) 46%, transparent) var(--dot-y),
        color-mix(in srgb, var(--mark-accent) 11%, transparent) calc(var(--end) * 0.7),
        transparent var(--end)
      );
      clip-path: polygon(
        calc(var(--dot-x) - var(--dot)) var(--dot-y),
        calc(var(--dot-x) + var(--dot)) var(--dot-y),
        calc(100% + 75 * var(--u)) var(--end),
        calc(-75 * var(--u)) var(--end)
      );
    }

    .writing .light {
      --end: calc(var(--top) + 610 * var(--u));
    }

    .answer {
      margin-top: calc(10 * var(--u));
    }

    .deck {
      align-self: end;
    }

    .writing .answer {
      margin-top: calc(22 * var(--u));
      padding: 0 calc(15 * var(--u));
    }

    .writing .deck {
      align-self: start;
      margin-top: calc(24 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    main {
      --logo: calc(200 * var(--u));
      --drop: calc(46 * var(--u));
    }

    .frame {
      grid-template:
        'mark answer' auto
        'panel answer' minmax(0, 1fr)
        'panel deck' auto / minmax(0, 0.8fr) minmax(0, 1fr);
      column-gap: calc(40 * var(--u));
    }

    .mark {
      grid-area: mark;
    }

    .panel {
      grid-area: panel;
    }

    .answer {
      grid-area: answer;
      align-self: center;
      margin-top: var(--bar);
    }

    .deck {
      grid-area: deck;
    }

    .writing .frame {
      grid-template-rows: auto auto minmax(0, 1fr);
      grid-template-areas: 'mark answer' 'panel answer' 'panel deck';
    }

    .writing .deck {
      margin-top: calc(20 * var(--u));
    }

    .light {
      background: linear-gradient(
        90deg,
        transparent var(--dot-x),
        color-mix(in srgb, var(--mark-accent) 46%, transparent) var(--dot-x),
        color-mix(in srgb, var(--mark-accent) 11%, transparent) 75%,
        transparent
      );
      clip-path: polygon(
        var(--dot-x) calc(var(--dot-y) - var(--dot)),
        100% calc(-75 * var(--u)),
        100% calc(100% + 75 * var(--u)),
        var(--dot-x) calc(var(--dot-y) + var(--dot))
      );
    }
  }
</style>
