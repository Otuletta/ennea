<script lang="ts">
  import { FRIEND_NUMBER_LENGTH } from '@sudoku/model';

  import CodeField from '../../components/CodeField.svelte';
  import CodeSlots from '../../components/CodeSlots.svelte';
  import Icon from '../../components/Icon.svelte';
  import Pill from '../../components/Pill.svelte';
  import ShareButton from '../../components/ShareButton.svelte';
  import { SharedLink } from '../../components/shared-link.svelte';
  import { rise } from '../../components/transitions';
  import { friends } from '../../friends/friends.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { pathOf } from '../../navigation/router.svelte';
  import { LINK_LABELS, text } from '../../text/es';
  import type { FriendDesk } from './friend-desk.svelte';

  let { desk }: { desk: FriendDesk } = $props();

  const link = new SharedLink();

  const number = $derived(friends.view?.number ?? '');
  const url = $derived(new URL(pathOf({ screen: 'friends', number }), location.href).href);

  function type(event: KeyboardEvent) {
    if (event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey) return;
    if (/^[1-9]$/.test(event.key)) desk.entry.type(Number(event.key));
    else if (event.key === 'Backspace') desk.entry.erase();
  }

  function submit(event: KeyboardEvent) {
    if (event.key === 'Enter') void desk.ask();
  }
</script>

<svelte:window onkeydown={type} />

<div class="add" in:rise>
  <section>
    <h2>{text.yourNumber}</h2>
    <div class="own">
      <output aria-label={number}>
        {#each number.match(/.{3}/g) as group, index (index)}<span>{group}</span>{/each}
      </output>
      {#if layout.isPhone}
        <ShareButton isCopied={link.state === 'done'} onshare={() => link.share(text.addMe, url)} />
      {:else}
        <Pill disabled={!number} onclick={() => link.copy(url)}>
          <Icon name={link.state === 'done' ? 'check' : 'link'} size={22} />
          <span aria-live="polite">{LINK_LABELS[link.state]}</span>
        </Pill>
      {/if}
    </div>
  </section>
  <section role="status">
    <h2>{text.theirNumber}</h2>
    <CodeSlots code={desk.entry.code} length={FRIEND_NUMBER_LENGTH} grouped />
    {#if !layout.isPhone}
      <CodeField
        bind:code={desk.entry.code}
        length={FRIEND_NUMBER_LENGTH}
        aria-label={text.theirNumber}
        onkeydown={submit}
        {@attach (field: HTMLElement) => field.focus()}
      />
    {/if}
  </section>
</div>

<style>
  .add {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-rows: repeat(2, minmax(0, 1fr));
  }

  section {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: calc(22 * var(--u));
    padding: 0 calc(48 * var(--u));
    font-size: calc(39 * var(--u));
  }

  section + section::before {
    content: '';
    position: absolute;
    inset: 0 calc(48 * var(--u)) auto;
    height: 1px;
    background: var(--hair);
  }

  h2 {
    margin: 0;
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 500;
    line-height: 1.2;
    color: var(--soft);
  }

  .own {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: calc(72 * var(--u));
  }

  output {
    display: flex;
    gap: 0.32em;
    font-size: calc(60 * var(--u));
    font-weight: 300;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
    user-select: all;
    -webkit-user-select: all;
  }

  section :global(.next) {
    background: var(--lens);
  }

  :global([data-layout~='phone']) {
    section {
      gap: calc(10 * var(--u));
      padding: 0 calc(28 * var(--u));
      font-size: calc(28.5 * var(--u));
    }

    section + section::before {
      inset-inline: calc(28 * var(--u));
    }

    h2 {
      font-size: max(14px, calc(20 * var(--u)));
    }

    output {
      font-size: calc(51 * var(--u));
    }
  }
</style>
