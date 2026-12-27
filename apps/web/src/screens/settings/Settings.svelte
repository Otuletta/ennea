<script lang="ts">
  import type { Snippet } from 'svelte';

  import type { Language } from '@sudoku/model';

  import { account } from '../../account/account.svelte';
  import Figures from '../../components/Figures.svelte';
  import NameField from '../../components/NameField.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import Segments, { type Segment } from '../../components/Segments.svelte';
  import { initialOf } from '../../components/glyphs';
  import { land } from '../../components/transitions';
  import { layout } from '../../layout/layout.svelte';
  import { router } from '../../navigation/router.svelte';
  import { DIGITS } from '../../play/cells';
  import { tintOf } from '../../room/colors';
  import { identity } from '../../room/identity.svelte';
  import { OWN_COLOR } from '../../room/teams';
  import { MISTAKE_LIMITS, chosenLimit, startsWithNotes } from '../../solo/preferences.svelte';
  import { text } from '../../text';
  import { language } from '../../text/language.svelte';
  import { theme } from '../../theme/theme.svelte';
  import Chimes from './Chimes.svelte';
  import Volumes from './Volumes.svelte';

  const OWN_TINT = tintOf(OWN_COLOR);
  const SPOKEN: Record<Language, string> = { es: 'Ñ', en: 'W' };

  const size = $derived(layout.isStacked ? 64 : layout.isTurned ? 58 : 304);
  const themes = $derived<Segment<'light' | 'dark'>[]>([
    { id: 'light', title: text.themes.light },
    { id: 'dark', title: text.themes.dark },
  ]);
  const languages: Segment<Language>[] = [
    { id: 'es', title: text.languages.es },
    { id: 'en', title: text.languages.en },
  ];
  const limits = $derived(
    MISTAKE_LIMITS.map((limit): Segment<string> => ({
      id: String(limit),
      title: String(limit),
      label: text.limit(limit),
      icon: limit === null ? 'endless' : undefined,
    })),
  );
  const answers = $derived<Segment<'yes' | 'no'>[]>([
    { id: 'yes', title: text.yes },
    { id: 'no', title: text.no },
  ]);
  const limit = $derived(chosenLimit.current);

  function chooseLimit(id: string) {
    chosenLimit.current = MISTAKE_LIMITS.find((limit) => String(limit) === id)!;
  }
</script>

{#snippet setting(name: string, figure: Snippet, control: Snippet, isBroad = false)}
  <li class={{ broad: isBroad }}>
    <div class="figure" aria-hidden="true">{@render figure()}</div>
    <span>{name}</span>
    <div class="control">{@render control()}</div>
  </li>
{/snippet}

{#snippet sky()}
  <svg class="sky" viewBox="0 0 100 100" style:--size={size * 0.655}>
    <ellipse cx="50" cy="101.6" rx="38" ry="4.6" fill="url(#figure-shade)" />
    {#if theme.painted === 'light'}
      <circle cx="50" cy="50" r="50" fill="url(#figure-sand)" />
    {:else}
      <path d="M64 2A50 50 0 1 0 98 63A41 41 0 0 1 64 2Z" fill="url(#figure-blue)" />
    {/if}
  </svg>
{/snippet}

{#snippet tongue()}
  {#key language.current}
    <div in:land>
      <Figures
        still
        size={size * 0.84}
        figures={[{ glyph: SPOKEN[language.current], ink: 'navy' }]}
      />
    </div>
  {/key}
{/snippet}

{#snippet allowance()}
  {#key limit}
    <div in:land>
      <Figures
        still
        size={limit === 10 ? size * 0.92 : size}
        figures={[
          { glyph: String(limit ?? 8), color: OWN_TINT, lies: limit === null ? 1 : undefined },
        ]}
      />
    </div>
  {/key}
{/snippet}

{#snippet notes()}
  <div class={['notes', { blank: !startsWithNotes.current }]} style:--size={size * 0.655}>
    {#each DIGITS as digit (digit)}<i style:--at={digit}>{digit}</i>{/each}
  </div>
{/snippet}

{#snippet initial()}
  {#key initialOf(identity.name)}
    <div in:land>
      <Figures
        still
        {size}
        figures={[
          identity.name
            ? { glyph: initialOf(identity.name), color: OWN_TINT }
            : { glyph: '?', look: 'dashed' },
        ]}
      />
    </div>
  {/key}
{/snippet}

{#snippet chimes()}<Chimes size={size * 0.655} />{/snippet}

{#snippet themeControl()}
  <Segments
    label={text.appearance}
    options={themes}
    value={theme.current}
    onpick={(_, button) => theme.toggle(button.getBoundingClientRect())}
  />
{/snippet}

{#snippet languageControl()}
  <Segments
    label={text.language}
    options={languages}
    value={language.current}
    onpick={(id) => language.choose(id)}
  />
{/snippet}

{#snippet limitControl()}
  <Segments label={text.mistakeLimit} options={limits} value={String(limit)} onpick={chooseLimit} />
{/snippet}

{#snippet notesControl()}
  <Segments
    label={text.startWithNotes}
    options={answers}
    value={startsWithNotes.current ? 'yes' : 'no'}
    onpick={(id) => (startsWithNotes.current = id === 'yes')}
  />
{/snippet}

{#snippet nameControl()}<NameField />{/snippet}

{#snippet soundControl()}<Volumes />{/snippet}

<Page title={text.settings} hasSound>
  <ul>
    {@render setting(text.appearance, sky, themeControl)}
    {@render setting(text.language, tongue, languageControl)}
    {@render setting(text.sound, chimes, soundControl, true)}
    {@render setting(text.mistakeLimit, allowance, limitControl, true)}
    {@render setting(text.autoNotes, notes, notesControl)}
    {@render setting(text.yourName, initial, nameControl)}
  </ul>

  {#snippet actions()}
    <Pill icon="lock" onclick={() => router.go({ screen: 'privacy' })}>{text.privacy}</Pill>
    {#if account.isOffered}
      <Pill icon="person" onclick={() => router.go({ screen: 'account' })}>{text.account}</Pill>
    {/if}
  {/snippet}
</Page>

<style>
  ul {
    position: absolute;
    top: calc(250 * var(--u));
    right: calc(56 * var(--u));
    left: calc(56 * var(--u));
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: calc(26 * var(--u));
    margin: 0;
    padding: 0;
    list-style: none;
  }

  ul::before {
    content: '';
    position: absolute;
    top: calc(256 * var(--u));
    right: 0;
    left: 0;
    height: calc(2 * var(--u));
    border-radius: 9px;
    background: var(--rule);
  }

  li {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .figure {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: calc(256 * var(--u));
  }

  span {
    margin: calc(40 * var(--u)) 0 calc(18 * var(--u));
    font-size: max(16px, calc(25 * var(--u)));
    line-height: 1.3;
    white-space: nowrap;
  }

  .control {
    width: 100%;
  }

  .sky {
    display: block;
    width: calc(var(--size) * var(--u));
    height: calc(var(--size) * var(--u));
    overflow: visible;
  }

  .notes {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    place-items: center;
    width: calc(var(--size) * var(--u));
    height: calc(var(--size) * var(--u));
    padding: calc(var(--size) * 0.07 * var(--u));
    border-radius: calc(var(--size) * 0.125 * var(--u));
    background: var(--raised);
    box-shadow: 0 calc(12 * var(--u)) calc(30 * var(--u)) calc(-12 * var(--u)) var(--shade);
    color: var(--soft);
  }

  i {
    font-size: calc(var(--size) * 0.175 * var(--u));
    font-style: normal;
    line-height: 1;
    transition:
      opacity 0.25s ease,
      scale 0.35s var(--bounce);
    transition-delay: calc(var(--at) * 22ms);
  }

  .blank i {
    opacity: 0;
    scale: 0.4;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    ul {
      position: static;
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 0;
      min-height: 0;
      margin: calc(8 * var(--u)) 0 0;
    }

    ul::before {
      display: none;
    }

    li {
      display: grid;
      flex: 1;
      grid-template-columns: calc(62 * var(--u)) minmax(0, 1fr) auto;
      align-content: center;
      align-items: center;
      border-bottom: 1px solid var(--rule);
    }

    li:last-child {
      border: 0;
    }

    .broad {
      flex-grow: 1.8;
      row-gap: calc(10 * var(--u));
    }

    .broad .control {
      grid-column: 1 / -1;
    }

    .figure {
      justify-content: flex-start;
      height: calc(46 * var(--u));
    }

    span {
      margin: 0;
      overflow: hidden;
      font-size: max(16px, calc(18.5 * var(--u)));
      text-overflow: ellipsis;
    }

    .control {
      width: auto;
    }

    .notes {
      box-shadow: none;
    }
  }

  :global([data-layout~='turned']) {
    ul {
      position: static;
      flex: 1;
      grid-template-rows: repeat(4, minmax(0, 1fr));
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0 calc(36 * var(--u));
      min-height: 0;
    }

    ul::before {
      display: none;
    }

    li {
      display: grid;
      grid-template-columns: calc(56 * var(--u)) minmax(0, 1fr) auto;
      align-items: center;
      border-bottom: 1px solid var(--rule);
    }

    li:nth-last-child(-n + 2) {
      border: 0;
    }

    .broad {
      grid-column: 1 / -1;
    }

    .figure {
      justify-content: flex-start;
      height: calc(42 * var(--u));
    }

    span {
      margin: 0;
      overflow: hidden;
      font-size: max(14.5px, calc(17 * var(--u)));
      text-overflow: ellipsis;
    }

    .control {
      width: auto;
    }

    .broad .control {
      min-width: calc(380 * var(--u));
    }

    .notes {
      box-shadow: none;
    }
  }
</style>
