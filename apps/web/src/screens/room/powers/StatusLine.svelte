<script lang="ts">
  import Icon from '../../../components/Icon.svelte';
  import type { IconName } from '../../../components/icons';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { BOOSTS, powersText as text } from '../../../text/powers';

  let { arsenal }: { arsenal: Arsenal } = $props();

  const seconds = $derived(Math.ceil(arsenal.untilRelief / 1000));
  const status = $derived.by((): { icon: IconName; label: string; isHarm: boolean } | null => {
    const { trouble, feverLeft, armed } = arsenal;
    if (trouble) return { icon: trouble.type, label: describeTrouble(), isHarm: true };
    if (feverLeft > 0) {
      const left = Math.ceil(feverLeft / 1000);
      return { icon: 'fever', label: text.inFever(left), isHarm: false };
    }
    const [first] = armed;
    return first ? { icon: first, label: text.armed(BOOSTS[first].name), isHarm: false } : null;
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

{#if status}
  <div class={['status', { harm: status.isHarm }]}>
    <Icon name={status.icon} size={24} />{status.label}
  </div>
{/if}

<style>
  .status {
    display: flex;
    align-items: center;
    gap: calc(7 * var(--u));
    font-weight: 650;
    color: var(--mine);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .status > :global(svg) {
    flex: none;
  }

  .harm {
    color: var(--wrong);
  }

  :global([data-layout~='upright']) .status {
    justify-content: flex-end;
  }
</style>
