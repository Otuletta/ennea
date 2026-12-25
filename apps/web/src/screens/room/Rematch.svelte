<script lang="ts">
  import Pill from '../../components/Pill.svelte';
  import type { Room } from '../../room/room.svelte';
  import { text } from '../../text/es';

  let { room }: { room: Room } = $props();

  const label = $derived.by(() => {
    if (!room.canRepeat) return text.needsRivals;
    if (room.wantsRematch) return text.waitingRematch(room.undecided.map(({ name }) => name));
    return room.isAskedForRematch ? text.acceptRematch : text.rematch;
  });
</script>

<Pill
  large
  main={!room.wantsRematch}
  aria-pressed={room.wantsRematch}
  disabled={!room.canRepeat}
  onclick={() => room.askForRematch(!room.wantsRematch)}
>
  {label}
</Pill>
