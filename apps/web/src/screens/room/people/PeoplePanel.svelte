<script lang="ts">
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text';
  import RoomPanel from '../RoomPanel.svelte';
  import KickQuestion from './KickQuestion.svelte';
  import PeopleList from './PeopleList.svelte';
  import ReportForm from './ReportForm.svelte';

  let { room }: { room: Room } = $props();

  const { people } = $derived(room);
  const person = $derived(room.players.find(({ id }) => id === people.chosen));
  const asking = $derived(
    person && (people.view === 'report' || people.view === 'kick') ? people.view : null,
  );
  const title = $derived.by(() => {
    if (asking === 'report') return text.report;
    return asking === 'kick' ? text.askKick(person!.name) : text.players;
  });
</script>

<RoomPanel
  {room}
  {title}
  step={asking ?? 'list'}
  onback={asking ? () => people.back() : undefined}
  onclose={() => people.close()}
>
  {#if person && asking === 'report'}
    <ReportForm {people} {person} />
  {:else if person && asking === 'kick'}
    <KickQuestion {room} {person} />
  {:else}
    <PeopleList {room} />
  {/if}
</RoomPanel>
