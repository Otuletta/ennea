<script lang="ts">
  import { text } from '../text';
  import NameStage from './NameStage.svelte';

  let { title, onenter }: { title: string; onenter: (name: string) => void } = $props();
</script>

<NameStage title={text.askName} detail={title} label={text.askName} action={text.enter} {onenter} />
