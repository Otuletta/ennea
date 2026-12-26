<script lang="ts">
  import { CONTACT } from '@sudoku/model';

  import Frame from '../../components/Frame.svelte';
  import Pill from '../../components/Pill.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { PRIVACY, text } from '../../text';
  import { transition } from '../../theme/transition';
  import SectionList from './SectionList.svelte';

  let read = $state<number | null>(null);
  let last = $state(0);
  let page = $state<HTMLElement>();
  let hasRead = $state(false);

  const total = $derived(PRIVACY.sections.length);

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
    hasRead = true;
  });

  const turn = (step: number) => open((last + step + total) % total);

  function goBack(event: KeyboardEvent) {
    if (event.key === 'Escape' && read !== null) open(null);
  }
</script>

<svelte:window onkeydown={goBack} />

{#snippet contact()}<a href="mailto:{CONTACT}">{CONTACT}</a>{/snippet}

{#snippet sections()}
  {#if read === null}
    <SectionList
      titles={PRIVACY.sections.map(({ title }) => title)}
      {last}
      isBack={hasRead}
      onopen={open}
    />
  {/if}
  <div class="page" tabindex="-1" hidden={read === null} bind:this={page}>
    {#each PRIVACY.sections as { title, paragraphs }, index (index)}
      <section hidden={index !== read}>
        <h2>{title}</h2>
        {#each paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
        {#if index === total - 1}<p>{PRIVACY.contact.invitation} {@render contact()}</p>{/if}
      </section>
    {/each}
  </div>
{/snippet}

<Frame picture={layout.isStacked ? undefined : sections}>
  {#snippet corner()}
    {#if read !== null}
      <RoundButton icon="close" label={PRIVACY.backToList} onclick={() => open(null)} />
    {/if}
  {/snippet}

  {#if layout.isStacked}{@render sections()}{/if}

  {#if read === null || !layout.isStacked}
    <div class="about">
      <h1>{text.privacy}</h1>
      <p>{PRIVACY.summary}</p>
      <p>{@render contact()}</p>
      {#if layout.isStacked}<small>{PRIVACY.updated}</small>{/if}
    </div>
  {/if}

  {#snippet actions()}
    {#if read !== null}
      <Pill onclick={() => turn(-1)}>{PRIVACY.previous}</Pill>
      <Pill main onclick={() => turn(1)}>{PRIVACY.next}</Pill>
    {:else if !layout.isStacked}
      <small>{PRIVACY.updated}</small>
    {/if}
  {/snippet}
</Frame>

<style>
  h1,
  h2,
  p {
    margin: 0;
  }

  a {
    color: inherit;
    text-decoration-color: var(--rule);
    text-underline-offset: 0.25em;
    white-space: nowrap;
  }

  .about {
    width: calc(420 * var(--u));
    font-size: max(14px, calc(25 * var(--u)));
    line-height: 1.35;
  }

  h1 {
    margin-left: calc(-4 * var(--u));
    font-size: calc(88 * var(--u));
    line-height: 1.04;
    letter-spacing: -0.028em;
  }

  .about p {
    margin-top: calc(18 * var(--u));
    text-wrap: pretty;
  }

  small {
    font-size: max(13px, calc(20 * var(--u)));
    line-height: 1.3;
    color: var(--soft);
  }

  .page {
    position: absolute;
    top: calc(50cqh - 420 * var(--u));
    left: calc(50cqw + 40 * var(--u));
    display: flex;
    flex-direction: column;
    width: calc(600 * var(--u));
    height: calc(840 * var(--u));
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    pointer-events: auto;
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
    margin: auto 0;
  }

  h2 {
    margin-bottom: calc(22 * var(--u));
    font-size: max(20px, calc(46 * var(--u)));
    line-height: 1.12;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  section p {
    font-size: max(14px, calc(21 * var(--u)));
    line-height: 1.42;
    text-wrap: pretty;
  }

  section p + p {
    margin-top: calc(14 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .about {
      width: 100%;
      font-size: max(13.5px, calc(17 * var(--u)));
    }

    h1 {
      margin-left: calc(-1 * var(--u));
      font-size: calc(46 * var(--u));
    }

    .about p {
      margin-top: calc(5 * var(--u));
    }

    small {
      display: block;
      margin-top: calc(3 * var(--u));
      font-size: max(13px, calc(15 * var(--u)));
    }

    .page {
      position: static;
      flex: 1 1 0;
      width: 100%;
      height: auto;
      min-height: 0;
      mask-image: linear-gradient(
        transparent,
        #000 calc(16 * var(--u)) calc(100% - 22 * var(--u)),
        transparent
      );
    }

    section {
      margin: 0 0 auto;
      padding: calc(20 * var(--u)) 0 calc(24 * var(--u));
    }

    h2 {
      margin-bottom: calc(12 * var(--u));
      font-size: calc(27 * var(--u));
    }

    section p {
      font-size: max(14px, calc(15.5 * var(--u)));
      line-height: 1.38;
    }

    section p + p {
      margin-top: calc(9 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    .about {
      width: calc(270 * var(--u));
      font-size: max(13px, calc(15.5 * var(--u)));
    }

    h1 {
      margin-left: calc(-1 * var(--u));
      font-size: calc(44 * var(--u));
    }

    .about p {
      margin-top: calc(7 * var(--u));
    }

    small {
      font-size: max(12.5px, calc(14 * var(--u)));
    }

    .page {
      top: 0;
      left: calc(50cqw - 50 * var(--u));
      width: calc(372 * var(--u));
      height: 100cqh;
      mask-image: linear-gradient(
        transparent,
        #000 calc(14 * var(--u)) calc(100% - 24 * var(--u)),
        transparent
      );
    }

    section {
      padding: calc(20 * var(--u)) 0 calc(26 * var(--u));
    }

    h2 {
      margin-bottom: calc(10 * var(--u));
      font-size: calc(25 * var(--u));
    }

    section p {
      font-size: max(13.5px, calc(15 * var(--u)));
    }

    section p + p {
      margin-top: calc(8 * var(--u));
    }
  }
</style>
