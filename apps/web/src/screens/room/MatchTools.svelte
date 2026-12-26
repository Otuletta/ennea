<script lang="ts">
  import ToolButton from '../../components/ToolButton.svelte';
  import Tools from '../../components/Tools.svelte';
  import { layout } from '../../layout/layout.svelte';
  import { SHORTCUTS } from '../../play/keyboard';
  import type { Match } from '../../room/match.svelte';
  import type { Room } from '../../room/room.svelte';
  import { text } from '../../text';
  import PowerSlot from './powers/PowerSlot.svelte';

  let { room, match }: { room: Room; match: Match } = $props();

  const isPlaying = $derived(match.phase === 'playing');
</script>

<Tools>
  {#if match.arsenal}
    <PowerSlot arsenal={match.arsenal} disabled={!isPlaying} onuse={() => room.usePower()} />
  {/if}
  {#if room.teams.mates.length > 0}
    <ToolButton
      icon="ping"
      shortcut={SHORTCUTS.ping}
      label={text.ping}
      disabled={!isPlaying}
      onclick={() => match.ping()}
    />
  {/if}
  <ToolButton
    icon="notes"
    shortcut={SHORTCUTS.notes}
    title={text.notesTip}
    label={text.notes}
    pressed={match.noting}
    disabled={!isPlaying}
    onclick={() => match.toggleNoting()}
  />
  {#if !layout.isStacked}
    <ToolButton
      icon="autoNotes"
      shortcut={SHORTCUTS.autoNotes}
      title={text.autoNotesTip}
      label={text.autoNotesShort}
      name={text.autoNotes}
      disabled={!isPlaying || !match.hasBlanks}
      onclick={() => match.fillNotes()}
    />
  {/if}
</Tools>
