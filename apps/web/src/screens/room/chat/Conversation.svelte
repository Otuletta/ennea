<script lang="ts">
  import type { Room } from '../../../room/room.svelte';
  import { penOf } from '../../../ropes/colors';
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
      {#if isFirst}<b style:color={pen}>{name}</b>{/if}
      {#if reaction}<ReactionFace {reaction} />{:else}{said}{/if}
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
    min-height: 0;
    padding: calc(4 * var(--u)) 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    font-size: max(15px, calc(22 * var(--u)));
    line-height: 1.35;
    outline: none;
  }

  .log > :first-child {
    margin-top: auto;
  }

  p {
    margin: 0;
    overflow-wrap: anywhere;
    user-select: text;
    -webkit-user-select: text;
  }

  .first:not(:first-child) {
    margin-top: calc(9 * var(--u));
  }

  b {
    margin-right: 0.45em;
  }

  .empty {
    margin: auto;
    color: var(--soft);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .log {
    padding: calc(4 * var(--u)) calc(8 * var(--u));
    font-size: max(15px, calc(17 * var(--u)));
  }
</style>
