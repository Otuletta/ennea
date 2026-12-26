<script lang="ts">
  import type { Language } from '@sudoku/model';

  import { language } from '../text/language.svelte';
  import RoundButton from './RoundButton.svelte';

  const NAMES: Record<Language, string> = { es: 'Español', en: 'English' };
</script>

<RoundButton label={NAMES[language.other]} onclick={() => language.choose(language.other)}>
  <span lang={language.other}>{language.other}</span>
</RoundButton>

<style>
  span {
    font-size: max(14px, calc(18 * var(--u)));
    font-weight: 600;
    text-transform: uppercase;
  }
</style>
