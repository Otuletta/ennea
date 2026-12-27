<script lang="ts" module>
  import type { IconName } from './icons';

  export interface Exit {
    icon: IconName;
    label: string;
    act: () => void;
  }
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';

  import { router } from '../navigation/router.svelte';
  import { text } from '../text';
  import Bar from './Bar.svelte';
  import BarButton from './BarButton.svelte';
  import SoundButton from './SoundButton.svelte';
  import ThemeButton from './ThemeButton.svelte';

  interface Props {
    title: string;
    kicker?: string;
    detail?: string;
    isAlert?: boolean;
    isColumn?: boolean;
    isSplit?: boolean;
    hasSound?: boolean;
    exit?: Exit;
    corner?: Snippet;
    aside?: Snippet;
    children?: Snippet;
    actions?: Snippet;
    panel?: Snippet;
  }

  let {
    title,
    kicker,
    detail,
    isAlert = false,
    isColumn = false,
    isSplit = false,
    hasSound = false,
    exit,
    corner,
    aside,
    children,
    actions,
    panel,
  }: Props = $props();

  const way = $derived<Exit>(
    exit ?? { icon: 'home', label: text.home, act: () => router.go({ screen: 'home' }) },
  );
</script>

<main class={{ beside: panel, split: isSplit }}>
  <Bar>
    {@render corner?.()}
    <BarButton icon={way.icon} label={way.label} onclick={way.act} />
    {#if hasSound}<SoundButton />{/if}
    <ThemeButton />
  </Bar>

  <div
    class={['head', { kicked: kicker || isColumn, joined: aside }]}
    style:--letters={title.length}
  >
    {#if kicker}<span>{kicker}</span>{/if}
    <h1>{title}</h1>
    {#if detail}<p role={isAlert ? 'alert' : undefined}>{detail}</p>{/if}
    {@render aside?.()}
  </div>

  <div class="body">{@render children?.()}</div>

  <div class="actions">{@render actions?.()}</div>

  {#if panel}<div class="panel">{@render panel()}</div>{/if}
</main>

<style>
  main {
    position: relative;
    width: min(100vw, calc(1440 * var(--u)));
    height: 100dvh;
    margin: 0 auto;
  }

  .head {
    --part: title;

    position: absolute;
    z-index: 1;
    top: calc(100 * var(--u));
    right: calc(56 * var(--u));
    left: calc(56 * var(--u));
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: calc(40 * var(--u));
  }

  h1 {
    flex: none;
    margin: 0 0 0 -0.04em;
    font-size: calc(min(66, 1560 / var(--letters)) * var(--u));
    font-weight: 300;
    line-height: calc(66 * var(--u));
    letter-spacing: -0.045em;
    white-space: nowrap;
  }

  p {
    min-width: 0;
    max-width: calc(860 * var(--u));
    margin: 0 0 0 auto;
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.4;
    text-align: right;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }

  span {
    color: var(--soft);
    font-size: max(16px, calc(28 * var(--u)));
    line-height: 1.2;
  }

  .actions:has(> :global(.lead:not(:empty))) {
    align-items: flex-end;
  }

  .kicked {
    top: calc(112 * var(--u));
    right: auto;
    flex-direction: column;
    gap: calc(8 * var(--u));
    max-width: calc(440 * var(--u));

    & h1 {
      font-size: calc(clamp(56, 800 / var(--letters), 78) * var(--u));
      line-height: 1.04;
      white-space: normal;
      text-wrap: balance;
    }

    & p {
      margin: calc(8 * var(--u)) 0 0;
      text-align: left;
      text-wrap: pretty;
    }
  }

  .body {
    --part: body;

    position: absolute;
    top: calc(50% - 450 * var(--u));
    right: 0;
    left: 0;
    height: calc(900 * var(--u));
  }

  .actions {
    --part: start;

    position: absolute;
    right: calc(56 * var(--u));
    bottom: calc(60 * var(--u));
    left: calc(56 * var(--u));
    display: flex;
    align-items: center;
    gap: calc(12 * var(--u));
  }

  .panel {
    --part: side;

    position: absolute;
    top: calc(50% - 344 * var(--u));
    right: calc(44 * var(--u));
    width: calc(330 * var(--u));
    height: calc(752 * var(--u));
  }

  .beside > .actions {
    right: calc(430 * var(--u));
  }

  .actions:empty {
    display: none;
  }

  .actions > :global(:last-child) {
    margin-left: auto;
  }

  .actions:has(> :global(.lead)) > :global(:last-child) {
    margin-left: 0;
  }

  .actions > :global(.lead) {
    margin-right: auto;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    main {
      display: flex;
      flex-direction: column;
      width: min(100vw, calc(520 * var(--u)));
      padding: env(safe-area-inset-top) 0
        max(calc(env(safe-area-inset-bottom) + 2 * var(--u)), calc(18 * var(--u)));
    }

    .head,
    .body,
    .actions {
      position: relative;
      inset: auto;
      margin: 0 calc(18 * var(--u));
    }

    .head {
      flex: none;
      flex-wrap: wrap;
      align-items: center;
      gap: 0 calc(12 * var(--u));
      padding: calc(2 * var(--u)) calc(2 * var(--u)) 0;
    }

    h1 {
      order: -2;
      margin-left: -0.03em;
      font-size: calc(min(40, 700 / var(--letters)) * var(--u));
      line-height: calc(46 * var(--u));
    }

    span {
      order: -3;
      flex-basis: 100%;
      font-size: max(14px, calc(17 * var(--u)));
      line-height: 1.3;
    }

    .kicked {
      flex-direction: row;
      max-width: none;

      & h1 {
        font-size: calc(min(44, 700 / var(--letters)) * var(--u));
        line-height: calc(50 * var(--u));
        white-space: nowrap;
      }

      &.joined {
        display: grid;
        grid-template: auto auto / minmax(0, 1fr) auto;

        & > :global(:last-child) {
          grid-area: 1 / 2 / 3;
        }
      }

      &.joined h1 {
        grid-row: 2;
        font-size: calc(clamp(33, 580 / var(--letters), 44) * var(--u));
        line-height: 1.1;
        white-space: normal;
      }

      & p {
        margin-top: calc(4 * var(--u));
      }
    }

    p {
      flex-basis: 100%;
      max-width: none;
      margin: calc(4 * var(--u)) 0 0;
      font-size: max(14px, calc(16.5 * var(--u)));
      line-height: 1.34;
      text-align: left;
      text-wrap: pretty;
    }

    .body {
      display: flex;
      flex: 1;
      flex-direction: column;
      height: auto;
      min-height: 0;
    }

    .actions {
      flex: none;
      flex-wrap: wrap;
      gap: calc(10 * var(--u));
      margin-top: calc(16 * var(--u));
    }

    .actions > :global(.pill) {
      flex: 1 1 auto;
    }

    .actions > :global(.pill.main) {
      flex: 1 0 100%;
    }

    .actions > :global(:last-child) {
      margin-left: 0;
    }
  }

  :global([data-layout~='turned']) main:has(> :global(header .corner > :nth-child(3))) .head {
    right: max(env(safe-area-inset-right), calc(236 * var(--u)));
  }

  :global([data-layout~='turned']) {
    main {
      display: flex;
      flex-direction: column;
      width: min(100vw, calc(844 * var(--u)));
      padding: calc(4 * var(--u)) max(env(safe-area-inset-right), calc(24 * var(--u)))
        max(env(safe-area-inset-bottom), calc(14 * var(--u)))
        max(env(safe-area-inset-left), calc(24 * var(--u)));
    }

    main > :global(header) {
      padding: 0;
      margin-right: calc(-10 * var(--u));
    }

    .head {
      top: calc(4 * var(--u));
      right: max(env(safe-area-inset-right), calc(170 * var(--u)));
      left: calc(max(env(safe-area-inset-left), 24 * var(--u)) + max(40px, 44 * var(--u)));
      z-index: 5;
      align-items: center;
      gap: calc(18 * var(--u));
      height: max(44px, calc(50 * var(--u)));
    }

    h1 {
      font-size: calc(min(30, 640 / var(--letters)) * var(--u));
      line-height: 1.1;
    }

    span {
      order: 1;
      font-size: max(12.5px, calc(14.5 * var(--u)));
    }

    .kicked {
      flex-direction: row;
      max-width: none;

      & h1 {
        font-size: calc(min(30, 640 / var(--letters)) * var(--u));
        white-space: nowrap;
      }

      & p {
        order: 2;
        margin: 0 0 0 auto;
        text-align: right;
      }
    }

    p {
      font-size: max(12.5px, calc(14.5 * var(--u)));
      line-height: 1.25;
    }

    .body,
    .actions {
      position: relative;
      inset: auto;
    }

    .body {
      display: flex;
      flex: 1;
      flex-direction: column;
      height: auto;
      min-height: 0;
    }

    .actions {
      flex: none;
      gap: calc(10 * var(--u));
      margin-top: calc(10 * var(--u));
    }

    .split > .actions {
      position: absolute;
      bottom: max(env(safe-area-inset-bottom), calc(14 * var(--u)));
      flex-wrap: wrap;
      width: calc(364 * var(--u));
    }

    .split > .actions > :global(.lead) {
      flex: 1 0 100%;
      margin-bottom: calc(6 * var(--u));
      padding-right: calc(24 * var(--u));
    }
  }
</style>
