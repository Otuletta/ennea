<script lang="ts">
  import BarButton from '../../../components/BarButton.svelte';
  import { SHORTCUTS } from '../../../play/keyboard';
  import type { Room } from '../../../room/room.svelte';
  import { chatEntry } from './entry';

  let { room }: { room: Room } = $props();

  const { icon, label, name } = $derived(chatEntry(room));
</script>

<BarButton
  {icon}
  {label}
  tip={name}
  news={room.talk.unread > 0}
  shortcut={SHORTCUTS.chat}
  onclick={() => room.toggleTalk()}
/>
