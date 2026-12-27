<script lang="ts">
  import Status from '../../components/Status.svelte';
  import { layout } from '../../layout/layout.svelte';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { clock, text } from '../../text';
  import StatusLine from './powers/StatusLine.svelte';

  let { room, match }: { room: Room; match: Match } = $props();

  const isCutting = $derived(match.untilCut !== null);
  const isInDanger = $derived(match.isInDanger && isCutting);
  const isCrowded = $derived(layout.name !== 'wide');
  const standing = $derived.by(() => {
    if (isInDanger) return text.inDanger;
    if (room.mode === 'duel') return text.lead(match.lead);
    if (room.mode === 'coop') return text.remaining(match.remaining);
    return text.position(match.place, match.ranking.length);
  });
  const isStanding = $derived(!isCrowded || !(match.arsenal?.trouble || isCutting) || isInDanger);
</script>

{#if match.arsenal}<StatusLine arsenal={match.arsenal} />{/if}
{#if isStanding && !(isCrowded && match.arsenal?.trouble)}
  <Status bad={isInDanger}>{standing}</Status>
{/if}
{#if isCutting && !(isCrowded && match.arsenal?.trouble)}
  <div role="timer">
    <Status bad={isInDanger}>{text.cutIn(clock(Math.ceil(match.untilCut! / 1000)))}</Status>
  </div>
{/if}
