<script lang="ts">
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text/es';
  import RoomPanel from '../RoomPanel.svelte';
  import KickQuestion from './KickQuestion.svelte';
  import PeopleList from './PeopleList.svelte';
  import PersonMenu from './PersonMenu.svelte';
  import ReportForm from './ReportForm.svelte';

  let { room }: { room: Room } = $props();

  const { people } = $derived(room);
  const person = $derived(room.players.find(({ id }) => id === people.chosen));
  const view = $derived(person ? people.view : 'list');
  const title = $derived.by(() => {
    if (!person || view === 'list') return text.playersIn(room.present.length);
    if (view === 'report') return text.reportPerson(person.name);
    return view === 'kick' ? text.askKick(person.name) : person.name;
  });
  const goBack = $derived(person && people.canGoBack ? () => people.back() : undefined);
</script>

<RoomPanel {title} step={view ?? 'list'} onback={goBack} onclose={() => people.close()}>
  {#if !person || view === 'list'}
    <PeopleList {room} />
  {:else if view === 'report'}
    <ReportForm {people} {person} />
  {:else if view === 'kick'}
    <KickQuestion {room} {person} />
  {:else}
    <PersonMenu {room} {person} />
  {/if}
</RoomPanel>
