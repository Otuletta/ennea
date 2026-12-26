<script lang="ts">
  import { text } from '../../text';
  import Question from './Question.svelte';
  import RoomPanel from './RoomPanel.svelte';

  let { onleave, onclose }: { onleave: () => void; onclose: () => void } = $props();
</script>

<RoomPanel title={text.askLeave} step="leave" {onclose}>
  <Question
    body={text.leavingIsFinal}
    yes={text.leave}
    no={text.stay}
    onyes={onleave}
    onno={onclose}
  />
</RoomPanel>
