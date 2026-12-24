<script lang="ts">
  import ModeChoices from '../../components/ModeChoices.svelte';
  import { search } from '../../room/search.svelte';

  let { onopen }: { onopen: (open: () => Promise<string>) => void } = $props();
</script>

<ModeChoices onpick={(mode) => onopen(() => search.start(mode))} />
