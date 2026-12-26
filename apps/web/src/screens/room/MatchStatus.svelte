<script lang="ts">
  import Status from '../../components/Status.svelte';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { clock, text } from '../../text';
  import StatusLine from './powers/StatusLine.svelte';

  let { room, match }: { room: Room; match: Match } = $props();

  const isCutting = $derived(match.untilCut !== null);
  const standing = $derived.by(() => {
    if (match.isInDanger && isCutting) return text.inDanger;
    if (room.mode === 'duel') return text.lead(match.lead);
    if (room.mode === 'coop') return text.remaining(match.remaining);
    return text.position(match.place, match.ranking.length);
  });
</script>

{#if match.arsenal}<StatusLine arsenal={match.arsenal} />{/if}
<Status bad={match.isInDanger && isCutting}>{standing}</Status>
{#if isCutting}
  <div role="timer">
    <Status>{text.cutIn(clock(Math.ceil(match.untilCut! / 1000)))}</Status>
  </div>
{/if}
