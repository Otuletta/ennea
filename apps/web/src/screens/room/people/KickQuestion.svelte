<script lang="ts">
  import type { Player } from '@sudoku/model';

  import Actions from '../../../components/Actions.svelte';
  import Pill from '../../../components/Pill.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text/es';

  let { room, person }: { room: Room; person: Player } = $props();

  function kick() {
    room.kick(person.id);
    room.people.close();
  }
</script>

<p>{text.kickIsFinal}</p>
<Actions>
  <Pill onclick={() => room.people.back()}>{text.cancel}</Pill>
  <Pill main onclick={kick}>{text.kickNow}</Pill>
</Actions>

<style>
  p {
    margin: calc(4 * var(--u)) calc(14 * var(--u)) calc(18 * var(--u));
    font-size: max(14px, calc(18 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
    text-wrap: pretty;
  }

  :global([data-layout~='phone']) p {
    margin-inline: calc(22 * var(--u));
    font-size: max(15px, calc(21 * var(--u)));
  }
</style>
