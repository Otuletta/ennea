<script lang="ts">
  import type { Room } from '../../../room/room.svelte';
  import { penOf } from '../../../room/colors';
  import { text } from '../../../text';
  import ReactionFace from './ReactionFace.svelte';

  let { room }: { room: Room } = $props();

  const rows = $derived(
    room.talk.remarks.map((remark, index, all) => {
      const isMine = remark.player === room.you;
      return {
        ...remark,
        name: isMine ? text.you : remark.name,
        isMine,
        isFirst: remark.player !== all[index - 1]?.player,
        pen: penOf(room.teams.colorOfPlayer(remark.player)),
      };
    }),
  );

  function stayAtTheEnd(log: HTMLElement) {
    if (rows.length > 0) log.scrollTop = log.scrollHeight;
  }
</script>

<div class="log" role="log" aria-label={text.chat} tabindex="-1" {@attach stayAtTheEnd}>
  {#each rows as { key, name, text: said, reaction, isMine, isFirst, pen } (key)}
    <p class={{ mine: isMine, first: isFirst }}>
      {#if isFirst}<b style:color={pen} class={{ hidden: isMine }}>{name}</b>{/if}
      {#if reaction}
        <span class="face"><ReactionFace {reaction} /></span>
      {:else}
        <span class="said">{said}</span>
      {/if}
    </p>
  {:else}
    <p class="empty">{text.nothingSaid}</p>
  {/each}
</div>

<style>
  .log {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: calc(6 * var(--u));
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    font-size: max(15px, calc(20 * var(--u)));
    line-height: 1.3;
    outline: none;
  }

  .log > :first-child {
    margin-top: auto;
  }

  p {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    margin: 0;
    overflow-wrap: anywhere;
    user-select: text;
    -webkit-user-select: text;
  }

  .mine {
    align-items: flex-end;
  }

  .first:not(:first-child) {
    margin-top: calc(8 * var(--u));
  }

  b {
    margin: 0 0 calc(4 * var(--u)) calc(4 * var(--u));
    font-size: max(13px, 0.85em);
    font-weight: 600;
  }

  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .said {
    max-width: 88%;
    padding: calc(9 * var(--u)) calc(17 * var(--u)) calc(10 * var(--u));
    border-radius: calc(22 * var(--u));
    background: var(--chip);
  }

  .mine .said {
    background: var(--fill);
    color: var(--on);
  }

  .face {
    padding: 0 calc(4 * var(--u));
    font-size: 1.9em;
    line-height: 1.1;
  }

  .empty {
    align-items: center;
    margin: auto;
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .log {
    font-size: max(15px, calc(17 * var(--u)));
  }
</style>
