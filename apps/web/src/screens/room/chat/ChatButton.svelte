<script lang="ts">
  import RoundButton from '../../../components/RoundButton.svelte';
  import type { Room } from '../../../room/room.svelte';
  import { chatEntry } from './entry';

  let { room }: { room: Room } = $props();

  const { icon, label } = $derived(chatEntry(room));
</script>

<RoundButton {icon} {label} badge={room.talk.unread} onclick={() => room.talk.toggle()} />
