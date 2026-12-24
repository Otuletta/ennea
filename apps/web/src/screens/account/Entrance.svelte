<script lang="ts">
  import type { Snippet } from 'svelte';

  import Logo from '../../components/Logo.svelte';
  import Panel from '../../components/Panel.svelte';
  import { text } from '../../text/es';
  import AccountCorner from './AccountCorner.svelte';

  interface Props {
    status: Snippet;
    children?: Snippet;
    deck: Snippet;
  }

  let { status, children, deck }: Props = $props();
</script>

<main>
  <div class="frame">
    {#if children}<div class="light" aria-hidden="true"></div>{/if}
    <div class="mark"><Logo /></div>
    <div class="panel"><Panel hero={text.enter}>{@render status()}</Panel></div>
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

  @media (max-aspect-ratio: 11/10) {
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
</style>
