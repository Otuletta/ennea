<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    label?: Snippet;
    hero: string;
    heroRole?: 'timer' | 'heading';
    size?: 'small' | 'medium' | 'large';
    raised?: boolean;
    urgent?: boolean;
    beside?: Snippet;
    children?: Snippet;
  }

  let {
    label,
    hero,
    heroRole,
    size = 'medium',
    raised = false,
    urgent = false,
    beside,
    children,
  }: Props = $props();

  const ROOM_FOR = { small: 16, medium: 11, large: Infinity };

  const longest = $derived(Math.max(...hero.split(' ').map(({ length }) => length)));
  const isNumeric = $derived(/^[\d:]+$/.test(hero));
</script>

<header class={[size, { raised }]}>
  <div class="heading">
    <div class="label">{@render label?.()}</div>
    <div
      class={['hero', { long: hero.length > 5 || !isNumeric, urgent }]}
      role={heroRole ?? 'img'}
      aria-label={hero}
      aria-level={heroRole === 'heading' ? 1 : undefined}
      style:--fit={Math.min(1, ROOM_FOR[size] / hero.length)}
      style:--longest={longest}
    >
      {#if isNumeric}
        {#each hero as glyph, index (hero.length - index)}
          <span class={['slot', { colon: glyph === ':' }]} aria-hidden="true">{glyph}</span>
        {/each}
      {:else}
        <span aria-hidden="true">{hero}</span>
      {/if}
    </div>
  </div>
  <div class="status" aria-live="polite">
    <div class="line">{@render children?.()}</div>
    <div class="beside">{@render beside?.()}</div>
  </div>
</header>

<style>
  header {
    position: relative;
    margin-top: calc(-40 * var(--u));
  }

  .raised {
    margin-top: calc(-380 * var(--u));
  }

  .label {
    display: flex;
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 500;
    line-height: 1.3;
    color: var(--soft);
  }

  .hero {
    display: flex;
    margin-left: -0.05em;
    font-size: calc(104 * var(--u));
    font-weight: 200;
    line-height: 1;
    white-space: nowrap;
    transition: color 0.4s ease;
  }

  .urgent {
    color: var(--amber);
  }

  .long {
    font-size: calc(min(84, 610 / var(--longest)) * var(--u));
  }

  .slot {
    width: 0.58em;
    text-align: center;
  }

  .colon {
    width: 0.24em;
  }

  .status {
    position: absolute;
    top: 100%;
    left: 0;
    width: 100%;
    margin-top: calc(18 * var(--u));
    font-size: max(14px, calc(19 * var(--u)));
    line-height: 1.4;
    text-wrap: balance;
    color: var(--soft);
  }

  :global([data-layout='tall']) {
    header {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: end;
      column-gap: calc(40 * var(--u));
      width: calc(684 * var(--u));
      min-height: calc(270 * var(--u));
      padding-top: calc(40 * var(--u));
      margin: 0;
    }

    .status {
      position: static;
      padding-bottom: calc(14 * var(--u));
    }
  }

  :global([data-layout~='phone']) {
    header {
      display: grid;
      grid-template:
        'label label' var(--bar)
        'hero beside' auto
        'line line' auto / auto minmax(0, 1fr);
      column-gap: calc(20 * var(--u));
      margin: 0;
      padding: 0 calc(15 * var(--u)) calc(14 * var(--u));
    }

    .heading,
    .status {
      display: contents;
    }

    .label {
      grid-area: label;
      align-items: center;
    }

    .hero {
      grid-area: hero;
      pointer-events: none;
      font-size: calc(78 * var(--fit) * var(--u));
      letter-spacing: -0.02em;
    }

    .large .hero {
      margin-top: calc(14 * var(--u));
      font-size: calc(110 * var(--u));
    }

    .large .long {
      margin-top: 0;
      font-size: calc(85 * var(--u));
    }

    .slot {
      width: 0.55em;
    }

    .colon {
      width: 0.22em;
    }

    .small .hero {
      font-size: calc(58 * var(--fit) * var(--u));
      white-space: normal;
      text-wrap: balance;
    }

    .line {
      grid-area: line;
    }

    .large .line {
      margin-top: calc(9 * var(--u));
    }

    .beside {
      grid-area: beside;
      align-self: end;
      justify-self: end;
      min-width: 0;
      text-align: right;
    }

    .large .beside {
      margin-bottom: calc(8 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    header {
      grid-template:
        'label' var(--bar)
        'hero' auto
        'line' auto
        'beside' auto / minmax(0, 1fr);
      padding-right: 0;
    }

    .label {
      font-size: max(13px, calc(19 * var(--u)));
      line-height: 1.2;
    }

    .hero {
      font-size: min(calc(78 * var(--u)), calc(160cqw / var(--longest)));
    }

    .small .hero {
      font-size: min(calc(58 * var(--u)), calc(160cqw / var(--longest)));
    }

    .large .hero {
      font-size: min(calc(76 * var(--u)), calc(160cqw / var(--longest)));
    }

    .beside {
      justify-self: start;
      text-align: left;
    }
  }

  :global([data-layout~='upright']) .label {
    max-width: calc(100% - 2 * var(--bar));
  }

  :global([data-layout~='upright'] main:has(.corner > :nth-child(3))) .label {
    max-width: calc(100% - 3 * var(--bar));
    line-height: 1.2;
  }

  @media (max-height: 340px) and (max-width: 700px) {
    :global([data-layout~='turned']) .small .hero {
      font-size: min(calc(46 * var(--u)), calc(160cqw / var(--longest)));
    }
  }

  @media (max-height: 700px) {
    :global([data-layout~='upright']) .small {
      grid-template-rows: 0 minmax(var(--bar), auto) auto;
      padding-right: calc(2 * var(--bar) + 8 * var(--u));

      .label {
        visibility: hidden;
      }

      .beside {
        align-self: center;
      }
    }

    :global([data-layout~='upright'] main:has(.corner > :nth-child(3))) .small {
      padding-right: calc(3 * var(--bar) + 8 * var(--u));
    }
  }
</style>
