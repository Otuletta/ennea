<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props extends HTMLButtonAttributes {
    main?: boolean;
    slim?: boolean;
    icon?: IconName;
    href?: string;
    children: Snippet;
  }

  let { main = false, slim = false, icon, href, children, ...rest }: Props = $props();
</script>

{#snippet content()}
  {#if icon}<Icon name={icon} />{/if}
  <span>{@render children()}</span>
{/snippet}

{#if href}
  <a class={['pill', { main, slim }]} {href} aria-label={rest['aria-label']}>{@render content()}</a>
{:else}
  <button class={['pill', { main, slim }]} {...rest}>{@render content()}</button>
{/if}

<style>
  .pill {
    --height: max(46px, calc(64 * var(--u)));
    --aside: calc(30 * var(--u));
    --size: max(16px, calc(22 * var(--u)));
    --mark: max(22px, calc(27 * var(--u)));

    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    gap: 0.5em;
    max-width: 100%;
    height: var(--height);
    padding: 0 var(--aside);
    border-radius: 999px;
    background: var(--chip);
    color: var(--ink);
    text-decoration: none;
    font-size: var(--size);
    font-weight: 500;
    line-height: 1.1;
    white-space: nowrap;
    transition:
      scale 0.28s var(--bounce),
      background 0.3s ease,
      color 0.3s ease,
      opacity 0.3s ease;
  }

  span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.3;
  }

  .pill > :global(svg) {
    width: var(--mark);
    margin-left: calc(var(--mark) * -0.18);
  }

  .main {
    --height: max(52px, calc(96 * var(--u)));
    --aside: calc(54 * var(--u));
    --size: max(18px, calc(29 * var(--u)));
    --mark: calc(38 * var(--u));

    background: var(--fill);
    color: var(--on);
    font-weight: 600;
  }

  .slim {
    --height: max(44px, calc(54 * var(--u)));
    --aside: calc(30 * var(--u));
    --size: max(15px, calc(21 * var(--u)));

    font-weight: 600;
  }

  @media (hover: hover) {
    .pill:not(:disabled, .main):hover {
      background: var(--chip-lit);
    }

    .main:not(:disabled):hover {
      scale: 1.02;
    }
  }

  .pill:not(:disabled):active {
    scale: 0.97;
  }

  .pill:disabled {
    background: var(--chip);
    color: var(--ink);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .pill {
      --height: max(48px, calc(54 * var(--u)));
      --aside: calc(14 * var(--u));
      --size: max(15px, calc(17 * var(--u)));
      --mark: calc(23 * var(--u));
    }

    .main {
      --height: max(52px, calc(66 * var(--u)));
      --size: max(18px, calc(22 * var(--u)));
      --mark: calc(29 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    .pill {
      --height: max(44px, calc(46 * var(--u)));
      --aside: calc(18 * var(--u));
      --size: max(14px, calc(15.5 * var(--u)));
      --mark: calc(21 * var(--u));
    }

    .main {
      --height: max(46px, calc(54 * var(--u)));
      --aside: calc(30 * var(--u));
      --size: max(16px, calc(19 * var(--u)));
      --mark: calc(26 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .slim {
    --height: max(44px, calc(42 * var(--u)));
    --aside: calc(17 * var(--u));
    --size: max(14.5px, calc(15.5 * var(--u)));
  }
</style>
