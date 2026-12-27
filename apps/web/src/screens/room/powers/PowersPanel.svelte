<script lang="ts">
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { powersText as text } from '../../../text';
  import RoomPanel from '../RoomPanel.svelte';
  import TargetList from './TargetList.svelte';

  let { room, arsenal }: { room: Room; arsenal: Arsenal } = $props();

  const close = () => (room.powers = null);
</script>

<RoomPanel title={text.toWhom} step="target" onclose={close}>
  <TargetList {room} {arsenal} isRescue={room.mode === 'coop'} onpick={close} />
</RoomPanel>
