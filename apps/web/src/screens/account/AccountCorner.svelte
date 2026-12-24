<script lang="ts">
  import RoundButton from '../../components/RoundButton.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { router } from '../../navigation/router.svelte';
  import { text } from '../../text/es';
</script>

<RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
<ThemeButton />
