<script lang="ts">
  import { untrack } from 'svelte';

  import { LONGEST_NAME } from '@sudoku/model';

  import { layout } from '../layout/layout.svelte';
  import { tintOf } from '../room/colors';
  import { OWN_COLOR } from '../room/teams';
  import { text } from '../text';
  import Field from './Field.svelte';
  import Figures from './Figures.svelte';
  import Page, { type Exit } from './Page.svelte';
  import Pill from './Pill.svelte';
  import Stage from './Stage.svelte';
  import { initialOf, widthOf } from './glyphs';

  interface Props {
    title: string;
    detail: string;
    label: string;
    action: string;
    first?: string;
    isAlert?: boolean;
    isBusy?: boolean;
    exit?: Exit;
    onenter: (name: string) => void;
  }

  const FORM = 'name-form';
  const LARGEST = 500;
  const ROOM = 1316;
  const REST = 0.4;

  let {
    title,
    detail,
    label,
    action,
    first = '',
    isAlert = false,
    isBusy = false,
    exit,
    onenter,
  }: Props = $props();

  let name = $state(untrack(() => first));

  const isValid = $derived(name.trim().length > 0);
  const size = $derived(Math.min(LARGEST, ROOM / Math.max(REST, widthOf(name))));

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (isValid && !isBusy) onenter(name);
  }

  function focus(field: HTMLInputElement) {
    field.focus();
    field.setSelectionRange(name.length, name.length);
  }
</script>

<Page {title} {detail} {isAlert} {exit}>
  <form id={FORM} onsubmit={submit}>
    {#if layout.name === 'wide'}
      <div class="name" style:font-size="calc({size} * var(--u))">
        <span aria-hidden="true"><i>{name.slice(0, 1)}</i>{name.slice(1)}</span>
        <input
          aria-label={label}
          maxlength={LONGEST_NAME}
          autocomplete="nickname"
          spellcheck="false"
          bind:value={name}
          {@attach focus}
        />
      </div>
      <div class="floor"></div>
      <p>{text.editName}</p>
    {:else}
      <Stage at={0}>
        <Figures
          size={layout.isTurned ? 250 : 400}
          figures={[
            isValid
              ? { glyph: initialOf(name), color: tintOf(OWN_COLOR) }
              : { glyph: '?', look: 'dashed' },
          ]}
        />
      </Stage>
      <Field
        aria-label={label}
        placeholder={text.yourName}
        maxlength={LONGEST_NAME}
        autocomplete="nickname"
        focused
        bind:value={name}
      />
    {/if}
  </form>

  {#snippet actions()}
    <Pill main form={FORM} disabled={!isValid || isBusy} type="submit">{action}</Pill>
  {/snippet}
</Page>

<style>
  .name {
    position: absolute;
    right: calc(56 * var(--u));
    bottom: calc(310 * var(--u));
    left: calc(56 * var(--u));
    height: 0.78em;
    font-family: var(--figures);
    font-kerning: none;
    line-height: 1;
    white-space: pre;
    transition: font-size 0.35s var(--glide);
  }

  .name span,
  .name input {
    position: absolute;
    bottom: -0.25em;
    left: 0;
    line-height: 1.2;
  }

  .name span {
    color: var(--figure);
    animation: rise 0.6s var(--bounce) both;
  }

  .name span:not(:empty)::before {
    content: '';
    position: absolute;
    right: -1%;
    bottom: 0.19em;
    left: -1%;
    z-index: -1;
    height: 0.085em;
    border-radius: 50%;
    background: radial-gradient(closest-side, var(--stand), transparent);
  }

  i {
    color: color-mix(in srgb, var(--tint-0) 86%, var(--deep));
    font-style: normal;
  }

  .name input {
    width: 100%;
    font: inherit;
    line-height: 1.2;
    color: transparent;
    caret-color: var(--accent);
    outline: none;
  }

  .floor {
    position: absolute;
    top: calc(590 * var(--u));
    right: calc(56 * var(--u));
    left: calc(56 * var(--u));
    height: calc(2 * var(--u));
    border-radius: 9px;
    background: var(--rule);
    transition: background 0.25s ease;
  }

  .name:focus-within + .floor {
    background: var(--accent);
  }

  p {
    position: absolute;
    top: calc(620 * var(--u));
    left: calc(56 * var(--u));
    margin: 0;
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
  }

  @keyframes rise {
    from {
      opacity: 0;
      translate: 0 -0.08em;
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) form {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    min-height: 0;
  }

  :global([data-layout~='turned']) form {
    flex-direction: row;
    gap: calc(28 * var(--u));
    align-items: center;

    & > :global(.stage) {
      flex: none;
      width: calc(200 * var(--u));
    }
  }
</style>
