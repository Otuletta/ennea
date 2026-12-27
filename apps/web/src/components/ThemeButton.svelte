<script lang="ts">
  import { theme } from '../theme/theme.svelte';
  import { text } from '../text';
  import BarButton from './BarButton.svelte';
</script>

<BarButton
  icon={theme.current === 'light' ? 'moon' : 'sun'}
  label={text.toTheme[theme.current === 'light' ? 'dark' : 'light']}
  tip={text.appearance}
  onclick={({ currentTarget }) => theme.toggle(currentTarget.getBoundingClientRect())}
/>
