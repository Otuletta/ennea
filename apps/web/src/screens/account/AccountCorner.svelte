<script lang="ts">
  import LanguageButton from '../../components/LanguageButton.svelte';
  import RoundButton from '../../components/RoundButton.svelte';
  import ThemeButton from '../../components/ThemeButton.svelte';
  import { router } from '../../navigation/router.svelte';
  import { text } from '../../text';
</script>

<RoundButton icon="home" label={text.home} onclick={() => router.go({ screen: 'home' })} />
<LanguageButton />
<ThemeButton />
