<script lang="ts">
  import RoundButton from '../../../components/RoundButton.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { text } from '../../../text/es';

  let { room }: { room: Room } = $props();
</script>

<RoundButton icon="people" label={text.players} onclick={() => room.togglePeople()} />
