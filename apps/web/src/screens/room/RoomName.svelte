<script lang="ts">
  import { LONGEST_NAME, type RoomGlance } from '@sudoku/model';

  import Field from '../../components/Field.svelte';
  import Gathered from '../../components/Gathered.svelte';
  import Page from '../../components/Page.svelte';
  import Pill from '../../components/Pill.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { glanceAt } from '../../room/api';
  import { tintOf } from '../../room/colors';
  import { LEVELS, MODES, text } from '../../text';

  interface Props {
    code: string;
    onenter: (name: string) => void;
  }

  const FORM = 'name-form';

  let { code, onenter }: Props = $props();

  let name = $state('');
  let glance = $state.raw<RoomGlance | null>(null);

  const isValid = $derived(name.trim().length > 0);
  const others = $derived(glance?.players ?? []);
  const host = $derived(others.find(({ isHost }) => isHost));
  const terms = $derived(
    glance ? `${MODES[glance.settings.mode]}, ${LEVELS[glance.settings.level]}.` : '',
  );
  const people = $derived([
    ...others.map((player, index) => ({
      id: index,
      glyph: String(index + 1),
      color: tintOf(index + 1),
      name: player.name,
      detail: player.isHost ? text.hosting : player.ready ? text.isReady : text.isPending,
    })),
    {
      id: 'you',
      glyph: String(others.length + 1),
      look: 'dashed' as const,
      name: name.trim() || text.yourName,
      detail: text.you,
    },
  ]);

  $effect(() => {
    glanceAt(code).then(
      (seen) => (glance = seen),
      () => undefined,
    );
  });

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (isValid) onenter(name);
  }
</script>

{#snippet field()}
  <form id={FORM} class="lead" onsubmit={submit}>
    <label for="your-name">{text.askName}</label>
    <Field
      id="your-name"
      placeholder={text.yourName}
      maxlength={LONGEST_NAME}
      autocomplete="nickname"
      focused
      bind:value={name}
    />
  </form>
{/snippet}

<Page
  kicker={text.room}
  title="{code.slice(0, 3)} {code.slice(3)}"
  detail={host ? `${text.isWaitingYou(host.name)} ${terms}` : text.share}
>
  <Gathered {people} label={text.players} />
  {#if layout.isStacked}{@render field()}{/if}

  {#snippet actions()}
    {#if !layout.isStacked}{@render field()}{/if}
    <Pill main form={FORM} type="submit" disabled={!isValid}>{text.enter}</Pill>
  {/snippet}
</Page>

<style>
  form {
    width: calc(440 * var(--u));
  }

  label {
    display: block;
    margin: 0 0 calc(14 * var(--u)) calc(4 * var(--u));
    color: var(--soft);
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.3;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) form {
    flex: none;
    width: 100%;

    & label {
      margin-bottom: calc(8 * var(--u));
      font-size: max(15px, calc(17 * var(--u)));
    }
  }

  :global([data-layout~='turned']) form {
    display: flex;
    align-items: center;
    gap: calc(12 * var(--u));

    & label {
      flex: none;
      margin: 0;
      font-size: max(14px, calc(15 * var(--u)));
    }
  }

  :global(main:has(#name-form) h1) {
    color: var(--figure);
    font-family: var(--figures);
    font-weight: 400;
    letter-spacing: 0;
  }
</style>
