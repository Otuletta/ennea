<script lang="ts">
  import { CODE_LENGTH, type Mode } from '@sudoku/model';

  import Choices from '../../components/Choices.svelte';
  import Panel from '../../components/Panel.svelte';
  import Scene from '../../components/Scene.svelte';
  import Switch from '../../components/Switch.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import type { Level } from '../../engine';
  import { router } from '../../navigation/router.svelte';
  import { openRoom } from '../../room/api';
  import { LONGEST_NAME, identity } from '../../room/identity.svelte';
  import { startGame, unfinishedGame } from '../../solo/current-game.svelte';
  import { LEVELS, LEVEL_DETAILS, MODES, MODE_DETAILS, text } from '../../text/es';
  import CodeField from './CodeField.svelte';
  import { homeTab } from './home-tab.svelte';
  import ResumeCard from './ResumeCard.svelte';

  const JOIN = 'join';
  const TABS = [
    { id: 'alone', title: text.alone },
    { id: 'together', title: text.together },
  ] as const;
  const LEVEL_ITEMS = Object.entries(LEVELS).map(([id, title]) => ({ id: id as Level, title }));
  const ROOM_ITEMS = [
    ...Object.entries(MODES).map(([id, title]) => ({ id: id as Mode, title })),
    { id: JOIN, title: text.haveCode },
  ] as const;
  const SLOTS = Array.from({ length: CODE_LENGTH }, (_, slot) => slot);

  const unfinished = unfinishedGame();

  let level = $state(2);
  let room = $state(0);
  let code = $state('');
  let opening = $state(false);
  let failed = $state(false);
  let field = $state<CodeField>();

  function playAlone(id: Level) {
    startGame(id);
    router.go({ screen: 'solo' });
  }

  function resume() {
    if (unfinished?.phase === 'hidden') unfinished.togglePause();
    router.go({ screen: 'solo' });
  }

  async function chooseRoom(id: Mode | typeof JOIN) {
    if (id === JOIN) return field?.focus();
    if (opening) return;
    opening = true;
    failed = false;
    try {
      router.go({ screen: 'room', code: await openRoom({ mode: id, level: 'medium' }) });
    } catch {
      failed = true;
    } finally {
      opening = false;
    }
  }

  function typeCode(event: KeyboardEvent) {
    if (homeTab.current !== 'together' || event.target instanceof HTMLInputElement) return;
    if (/^[1-9]$/.test(event.key) && !event.metaKey && !event.ctrlKey) field?.focus();
  }
</script>

<svelte:window onkeydown={typeCode} />

<Scene>
  {#snippet panel()}
    <Panel hero={text.title}>
      {#snippet label()}{/snippet}
      {#if homeTab.current === 'alone'}
        <div>{text.chooseLevel}</div>
      {:else}
        <div role={failed ? 'alert' : undefined}>{failed ? text.roomFailed : text.chooseMode}</div>
        <label>
          {text.yourName}
          <input
            maxlength={LONGEST_NAME}
            autocomplete="nickname"
            spellcheck="false"
            value={identity.name}
            onchange={(event) => (identity.name = event.currentTarget.value)}
          />
        </label>
      {/if}
    </Panel>
  {/snippet}

  {#snippet slab()}
    {#if homeTab.current === 'alone'}
      <Choices
        items={LEVEL_ITEMS}
        label={text.levels}
        bind:current={level}
        onpick={({ id }) => playAlone(id)}
      >
        {#snippet detail({ id })}{LEVEL_DETAILS[id]}{/snippet}
      </Choices>
    {:else}
      <Choices
        items={ROOM_ITEMS}
        label={text.modes}
        bind:current={room}
        onpick={({ id }) => chooseRoom(id)}
      >
        {#snippet detail({ id })}
          {#if id === JOIN}
            <span class="code">
              {#each SLOTS as slot (slot)}
                <span class={{ next: slot === code.length }}>{code[slot] ?? ''}</span>
              {/each}
            </span>
          {:else}
            {MODE_DETAILS[id]}
          {/if}
        {/snippet}
      </Choices>
      <CodeField
        bind:this={field}
        bind:code
        onfocus={() => (room = ROOM_ITEMS.length - 1)}
        oncomplete={(complete) => router.go({ screen: 'room', code: complete })}
      />
    {/if}
  {/snippet}

  {#snippet deck()}
    <Switch options={TABS} label={text.options} bind:value={homeTab.current} />
  {/snippet}

  {#snippet side()}
    {#if unfinished && homeTab.current === 'alone'}
      <ResumeCard game={unfinished} onresume={resume} />
    {/if}
  {/snippet}

  {#snippet corner()}<ThemeButton />{/snippet}
</Scene>

<style>
  label {
    display: block;
    margin-top: calc(26 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
  }

  label input {
    display: block;
    width: 100%;
    padding: calc(4 * var(--u)) 0 calc(8 * var(--u));
    border-bottom: 1px solid var(--rule);
    border-radius: 0;
    font-size: max(18px, calc(30 * var(--u)));
    font-weight: 400;
    color: var(--ink);
    outline: none;
    transition: border-color 0.2s ease;
  }

  label input:focus {
    border-color: var(--ink);
  }

  .code {
    display: flex;
    gap: calc(8 * var(--u));
  }

  .code span {
    display: grid;
    place-items: center;
    width: calc(36 * var(--u));
    height: calc(52 * var(--u));
    border-radius: calc(12 * var(--u));
    background: color-mix(in srgb, currentColor 9%, transparent);
    font-size: calc(28 * var(--u));
    font-weight: 500;
  }

  .code .next {
    background: color-mix(in srgb, currentColor 20%, transparent);
  }
</style>
