<script lang="ts">
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text/es';
  import ReactionFace from './ReactionFace.svelte';

  let { room }: { room: Room } = $props();

  const rows = $derived(
    room.talk.remarks.map((remark, index, all) => ({
      ...remark,
      isMine: remark.player === room.you,
      isFirst: remark.player !== all[index - 1]?.player,
      tint: room.teams.tintOfPlayer(remark.player),
    })),
  );

  function stayAtTheEnd(log: HTMLElement) {
    if (rows.length > 0) log.scrollTop = log.scrollHeight;
  }
</script>

<div class="log" role="log" aria-label={text.chat} tabindex="-1" {@attach stayAtTheEnd}>
  {#each rows as { key, name, text: said, reaction, isMine, isFirst, tint } (key)}
    <div class={['row', { mine: isMine, first: isFirst }]}>
      {#if isFirst && !isMine}<b style:color={tint}>{name}</b>{/if}
      {#if reaction}
        <span class="face"><ReactionFace {reaction} /></span>
      {:else}
        <p>{said}</p>
      {/if}
    </div>
  {:else}
    <p class="empty">{text.nothingSaid}</p>
  {/each}
</div>

<style>
  .log {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: calc(4 * var(--u));
    min-height: 0;
    padding: calc(4 * var(--u)) calc(14 * var(--u));
    overflow: hidden auto;
    overscroll-behavior: contain;
    outline: none;
    scrollbar-width: thin;
    scrollbar-color: var(--rule) transparent;
    user-select: text;
    -webkit-user-select: text;
  }

  .log > :global(:first-child) {
    margin-top: auto;
  }

  .row {
    display: grid;
    flex: none;
    justify-items: start;
    max-width: 88%;
  }

  .first {
    margin-top: calc(8 * var(--u));
  }

  .mine {
    align-self: flex-end;
    justify-items: end;
  }

  b {
    margin: 0 0 calc(3 * var(--u)) calc(2 * var(--u));
    font-size: max(12px, calc(15 * var(--u)));
    font-weight: 650;
  }

  p {
    margin: 0;
    padding: calc(8 * var(--u)) calc(14 * var(--u));
    border-radius: calc(20 * var(--u));
    background: var(--chip);
    font-size: max(14px, calc(18 * var(--u)));
    line-height: 1.3;
    overflow-wrap: anywhere;
  }

  .mine p {
    background: var(--lens);
    color: var(--lens-ink);
  }

  .face {
    font-size: max(28px, calc(36 * var(--u)));
  }

  .empty {
    align-self: center;
    margin-bottom: auto;
    background: none;
    color: var(--soft);
    text-align: center;
    text-wrap: balance;
  }

  :global([data-layout~='phone']) {
    b {
      font-size: max(13px, calc(18 * var(--u)));
    }

    p {
      font-size: max(15px, calc(21 * var(--u)));
    }
  }
</style>
