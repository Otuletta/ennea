<script lang="ts">
  import Slider from '../../components/Slider.svelte';
  import { VOLUME_STEP, sound } from '../../sound/sound.svelte';
  import { text } from '../../text';

  const SAMPLE = 6_000;
  const HALFWAY = 0.4;

  let tasted = $state(0);

  $effect(() => {
    if (tasted === 0) return;
    const timer = setTimeout(() => (tasted = 0), SAMPLE);
    return () => clearTimeout(timer);
  });

  const isTasting = $derived(tasted > 0);

  $effect(() => {
    if (isTasting) return sound.accompany(() => HALFWAY);
  });

  function setMusic(volume: number) {
    sound.music = volume;
    tasted += 1;
  }

  function setEffects(volume: number) {
    sound.effects = volume;
    sound.play('place', { digit: 1 + Math.round((volume / 100) * 8) });
  }
</script>

<div class="volumes" role="group" aria-label={text.sound}>
  <Slider
    label={text.music}
    icon="music"
    value={sound.music}
    step={VOLUME_STEP}
    isAsleep={sound.isMuted}
    onslide={setMusic}
  />
  <Slider
    label={text.effects}
    icon="sound"
    value={sound.effects}
    step={VOLUME_STEP}
    isAsleep={sound.isMuted}
    onslide={setEffects}
  />
</div>

<style>
  .volumes {
    display: grid;
    width: 100%;
    margin: calc(-14 * var(--u)) 0;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .volumes {
    grid-template-columns: 1fr 1fr;
    gap: calc(22 * var(--u));
    margin: 0;
  }
</style>
