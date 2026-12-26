<script lang="ts">
  import { CONTACT } from '@sudoku/model';

  import LanguageButton from '../../components/LanguageButton.svelte';
  import Logo from '../../components/Logo.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { router } from '../../navigation/router.svelte';
  import { PRIVACY, text } from '../../text';
</script>

<main>
  <div class="mark"><Logo /></div>

  <div class="corner">
    <RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
    <LanguageButton />
    <ThemeButton />
  </div>

  <div class="page" tabindex="-1" {@attach (page) => page.focus()}>
    <header>
      <h1>{text.privacy}</h1>
      <p>{PRIVACY.summary}</p>
      <small>{PRIVACY.updated}</small>
    </header>

    <article>
      {#each PRIVACY.sections as { title, paragraphs } (title)}
        <section>
          <h2>{title}</h2>
          {#each paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
        </section>
      {/each}
      <section>
        <h2>{PRIVACY.contact.title}</h2>
        <p>{PRIVACY.contact.invitation} <a href="mailto:{CONTACT}">{CONTACT}</a></p>
      </section>
    </article>
  </div>
</main>

<style>
  main {
    --head: calc(120 * var(--u));

    position: relative;
    height: 100dvh;
  }

  .mark {
    --part: mark;

    position: absolute;
    z-index: 1;
    top: calc(44 * var(--u));
    left: calc(64 * var(--u));
    width: calc(46 * var(--u));
  }

  .corner {
    --part: corner;

    position: absolute;
    z-index: 1;
    top: calc(40 * var(--u));
    right: calc(64 * var(--u));
    display: flex;
    gap: calc(8 * var(--u));
  }

  .page {
    display: grid;
    grid-template-columns: calc(400 * var(--u)) calc(680 * var(--u));
    column-gap: calc(84 * var(--u));
    height: 100%;
    padding: 0 calc(64 * var(--u));
    overflow: hidden auto;
    overscroll-behavior: contain;
    outline: none;
    mask: linear-gradient(transparent calc(var(--head) - 14 * var(--u)), #000 var(--head));
  }

  header {
    position: sticky;
    top: 0;
    align-self: start;
    padding-top: calc(250 * var(--u));
  }

  h1 {
    margin: 0 0 calc(18 * var(--u)) -0.05em;
    font-size: calc(84 * var(--u));
    font-weight: 200;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  header p {
    margin: 0;
    font-size: max(15px, calc(20 * var(--u)));
    line-height: 1.45;
    text-wrap: pretty;
  }

  small {
    display: block;
    margin-top: calc(18 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
    color: var(--soft);
  }

  article {
    padding: calc(250 * var(--u)) 0 calc(120 * var(--u));
    font-size: max(16px, calc(19 * var(--u)));
    line-height: 1.55;
  }

  section + section {
    margin-top: calc(34 * var(--u));
    padding-top: calc(34 * var(--u));
    border-top: 1px solid var(--rule);
  }

  h2 {
    margin: 0 0 calc(12 * var(--u));
    font-size: max(19px, calc(28 * var(--u)));
    font-weight: 500;
    line-height: 1.25;
  }

  section p {
    margin: 0;
    color: var(--soft);
    text-wrap: pretty;
  }

  section p + p {
    margin-top: 0.8em;
  }

  a {
    color: var(--ink);
    font-weight: 550;
    text-decoration-color: var(--rule);
    text-underline-offset: 0.25em;
    white-space: nowrap;
  }

  :global([data-layout='tall']) {
    .mark {
      top: calc(28 * var(--u));
      left: calc(28 * var(--u));
    }

    .corner {
      top: calc(24 * var(--u));
      right: calc(28 * var(--u));
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .page {
      display: block;
      padding: 0 calc(28 * var(--u));
    }

    header {
      position: static;
      padding-top: calc(170 * var(--u));
    }

    article {
      padding-top: calc(64 * var(--u));
    }
  }

  :global([data-layout~='phone']) {
    main {
      --head: calc(var(--top) + var(--bar) + 10 * var(--u));
    }

    .mark {
      top: calc(var(--top) + 6 * var(--u));
      left: calc(var(--left) + 15 * var(--u));
      width: calc(45 * var(--u));
    }

    .corner {
      top: var(--top);
      right: var(--right);
      gap: 0;
    }

    .page {
      padding: 0 calc(var(--right) + 15 * var(--u)) 0 calc(var(--left) + 15 * var(--u));
    }

    header {
      padding-top: calc(var(--head) + 40 * var(--u));
    }

    article {
      padding-bottom: calc(var(--bottom) + 40 * var(--u));
    }
  }

  :global([data-layout~='turned']) {
    .page {
      grid-template-columns: minmax(0, 0.62fr) minmax(0, 1fr);
      column-gap: calc(36 * var(--u));
    }

    header {
      padding-top: calc(var(--head) + 14 * var(--u));
    }

    h1 {
      font-size: calc(58 * var(--u));
    }

    article {
      padding-top: calc(var(--head) + 14 * var(--u));
    }
  }
</style>
