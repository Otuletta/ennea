<script lang="ts">
  import Status from '../../../components/Status.svelte';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { BOOSTS, powersText as text } from '../../../text';

  let { arsenal }: { arsenal: Arsenal } = $props();

  const seconds = $derived(Math.ceil(arsenal.untilRelief / 1000));
  const status = $derived.by((): { label: string; isHarm: boolean } | null => {
    const { trouble, feverLeft, armed } = arsenal;
    if (trouble) return { label: describeTrouble(), isHarm: true };
    if (feverLeft > 0) {
      const left = Math.ceil(feverLeft / 1000);
      return { label: text.inFever(left), isHarm: false };
    }
    const [first] = armed;
    return first ? { label: text.armed(BOOSTS[first].name), isHarm: false } : null;
  });

  function describeTrouble(): string {
    const { trouble } = arsenal;
    switch (trouble?.type) {
      case 'burn':
        return text.burning;
      case 'fog':
        return text.fogged(seconds);
      case 'lock':
        return text.locked(seconds);
      case 'blackout':
        return text.dark(seconds);
      case 'bomb':
        return text.ticking(seconds);
      case 'thinIce':
        return text.onThinIce(seconds);
      default:
        return text.inDebt(trouble?.left ?? 0);
    }
  }
</script>

{#if status}<Status bad={status.isHarm}>{status.label}</Status>{/if}
