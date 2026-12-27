<script lang="ts">
  import { CONTACT } from '@sudoku/model';

  import Figures from '../../components/Figures.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { PRIVACY, text } from '../../text';
  import { transition } from '../../theme/transition';
  import SectionList from './SectionList.svelte';

  const { sections, contact } = $derived(PRIVACY);

  let read = $state<number | null>(null);
  let last = $state<number | null>(null);
  let page = $state<HTMLElement>();

  const size = $derived.by(() => {
    if (layout.isTurned) return 210;
    return layout.isStacked ? 104 : 480;
  });

  function open(section: number | null) {
    transition('screen', () => {
      read = section;
      if (section !== null) last = section;
    });
  }

  $effect(() => {
    if (read === null || !page) return;
    page.scrollTop = 0;
    page.focus({ preventScroll: true });
  });

  const turn = (step: number) => open((read! + step + sections.length) % sections.length);

  function goBack(event: KeyboardEvent) {
    if (event.key === 'Escape' && read !== null) open(null);
  }
</script>

<svelte:window onkeydown={goBack} />

{#snippet digit()}
  <div class="digit">
    {#key read}
      <Figures figures={[{ glyph: String(read! + 1), ink: read! % 2 ? 'blue' : 'navy' }]} {size} />
    {/key}
  </div>
{/snippet}

<Page
  kicker={read === null ? undefined : text.privacy}
  title={read === null ? text.privacy : sections[read]!.title}
  detail={read === null ? PRIVACY.summary : undefined}
  aside={read !== null && layout.isStacked ? digit : undefined}
  exit={read === null
    ? undefined
    : { icon: 'close', label: PRIVACY.backToList, act: () => open(null) }}
  isColumn
>
  {#if read === null}
    <SectionList titles={sections.map(({ title }) => title)} {last} onopen={open} />
  {:else if !layout.isStacked}
    {@render digit()}
  {/if}

  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="page"
    role="region"
    aria-label={sections[read ?? 0]!.title}
    tabindex="0"
    hidden={read === null}
    bind:this={page}
  >
    {#each sections as { title, paragraphs }, index (index)}
      <section hidden={index !== read}>
        <h2>{title}</h2>
        {#each paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
        {#if index === sections.length - 1}
          <p>{contact.invitation} <a href="mailto:{CONTACT}">{CONTACT}</a></p>
        {/if}
      </section>
    {/each}
  </div>

  {#snippet actions()}
    {#if read === null}
      <div class="lead contact">
        <Pill icon="chat" href="mailto:{CONTACT}" aria-label="{contact.title}, {CONTACT}">
          {contact.title}
        </Pill>
        <small>{PRIVACY.updated}</small>
      </div>
    {:else}
      {#if !layout.isStacked}<span class="lead"></span>{/if}
      <Pill icon="back" onclick={() => turn(-1)}>{PRIVACY.previous}</Pill>
      <Pill aria-label={PRIVACY.backToList} onclick={() => open(null)}>
        {layout.isStacked ? PRIVACY.list : PRIVACY.backToList}
      </Pill>
      <Pill main onclick={() => turn(1)}>{PRIVACY.next}</Pill>
    {/if}
  {/snippet}
</Page>

<style>
  .digit {
    position: absolute;
    bottom: calc(66 * var(--u));
    left: calc(56 * var(--u));
  }

  .page {
    position: absolute;
    top: calc(112 * var(--u));
    right: calc(56 * var(--u));
    bottom: calc(190 * var(--u));
    left: calc(560 * var(--u));
    overflow: hidden auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    mask-image: linear-gradient(#000 calc(100% - 40 * var(--u)), transparent);
    user-select: text;
    -webkit-user-select: text;
  }

  .page:focus-visible {
    outline: none;
  }

  [hidden] {
    display: none;
  }

  section {
    max-width: calc(800 * var(--u));
    padding: calc(4 * var(--u)) 0 calc(44 * var(--u));
  }

  h2 {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  p {
    margin: 0;
    font-size: max(16px, calc(26 * var(--u)));
    line-height: 1.6;
    text-wrap: pretty;
  }

  p + p {
    margin-top: calc(28 * var(--u));
  }

  a {
    color: inherit;
    text-decoration-color: var(--soft);
    text-underline-offset: 0.25em;
    white-space: nowrap;
  }

  .contact {
    display: flex;
    flex-direction: column;
    gap: calc(22 * var(--u));
    align-items: flex-start;
  }

  small {
    color: var(--soft);
    font-size: max(13px, calc(19 * var(--u)));
    line-height: 1.3;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .digit {
      position: static;
      flex: none;
      margin-right: calc(4 * var(--u));
    }

    .page {
      position: relative;
      inset: auto;
      flex: 1 1 0;
      min-height: 0;
      margin-top: calc(12 * var(--u));
      mask-image: linear-gradient(
        transparent,
        #000 calc(12 * var(--u)) calc(100% - 22 * var(--u)),
        transparent
      );
    }

    section {
      padding: calc(12 * var(--u)) 0 calc(24 * var(--u));
    }

    p {
      font-size: max(16px, calc(17.5 * var(--u)));
      line-height: 1.55;
    }

    p + p {
      margin-top: calc(16 * var(--u));
    }

    small {
      font-size: max(13px, calc(15 * var(--u)));
    }

    .contact {
      flex: 1;
      gap: calc(10 * var(--u));
      align-items: stretch;
      text-align: center;
    }
  }

  :global([data-layout='tall']) p {
    font-size: calc(19 * var(--u));
  }

  :global([data-layout~='turned']) {
    .digit {
      bottom: 0;
      left: calc(20 * var(--u));
    }

    .page {
      top: calc(4 * var(--u));
      right: 0;
      bottom: 0;
      left: calc(270 * var(--u));
      mask-image: linear-gradient(
        transparent,
        #000 calc(10 * var(--u)) calc(100% - 18 * var(--u)),
        transparent
      );
    }

    section {
      max-width: none;
      padding: calc(8 * var(--u)) 0 calc(20 * var(--u));
    }

    p {
      font-size: max(14.5px, calc(16 * var(--u)));
      line-height: 1.5;
    }

    p + p {
      margin-top: calc(12 * var(--u));
    }

    small {
      font-size: max(12.5px, calc(14 * var(--u)));
    }

    .contact {
      flex-direction: row;
      gap: calc(18 * var(--u));
      align-items: center;
    }
  }
</style>
