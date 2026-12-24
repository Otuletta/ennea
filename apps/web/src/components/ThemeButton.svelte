<script lang="ts">
  import { text } from '../text/es';
  import { theme } from '../theme/theme.svelte';
  import RoundButton from './RoundButton.svelte';

  const label = $derived(theme.current === 'dark' ? text.lightMode : text.darkMode);
</script>

<RoundButton
  icon="theme"
  {label}
  onclick={(event) => theme.toggle(event.currentTarget.getBoundingClientRect())}
/>
