<script lang="ts">
  import { sound } from '../sound/sound.svelte';
  import { text } from '../text';
  import BarButton from './BarButton.svelte';
</script>

<BarButton
  icon={sound.isMuted ? 'muted' : 'sound'}
  label={sound.isMuted ? text.unmute : text.mute}
  tip={text.sound}
  onclick={() => (sound.isMuted = !sound.isMuted)}
/>
