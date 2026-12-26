<script lang="ts">
  import type { Player } from '@sudoku/model';

  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text';
  import Question from '../Question.svelte';

  let { room, person }: { room: Room; person: Player } = $props();

  function kick() {
    room.kick(person.id);
    room.people.close();
  }
</script>

<Question
  body={text.kickIsFinal}
  yes={text.kickNow}
  no={text.cancel}
  onyes={kick}
  onno={() => room.people.back()}
/>
