<script lang="ts">
  import RoundButton from '../../../components/RoundButton.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { chatEntry } from './entry';

  let { room, filled = false }: { room: Room; filled?: boolean } = $props();

  const { icon, label } = $derived(chatEntry(room));
</script>

<RoundButton {icon} {label} {filled} badge={room.talk.unread} onclick={() => room.toggleTalk()} />
