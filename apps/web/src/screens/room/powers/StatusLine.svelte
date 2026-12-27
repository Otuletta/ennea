<script lang="ts">
  import type { Boost, Hazard } from '@sudoku/model';

  import PowerImage from '../../../components/PowerImage.svelte';
  import { land } from '../../../components/transitions';
  import type { Arsenal } from '../../../room/arsenal.svelte';
  import { BOOSTS, powersText as text } from '../../../text';

  let { arsenal }: { arsenal: Arsenal } = $props();

  interface State {
    power: Boost | Hazard;
    label: string;
    detail?: string;
  }

  const seconds = $derived(Math.ceil(arsenal.untilRelief / 1000));
  const status = $derived.by((): State | null => {
    const { trouble, sender, feverLeft, armed } = arsenal;
    if (trouble) {
      const detail = sender ? text.sentBy(sender, trouble.type) : undefined;
      return { power: trouble.type, label: describeTrouble(), detail };
    }
    if (feverLeft > 0) {
      return { power: 'fever', label: text.inFever(Math.ceil(feverLeft / 1000)) };
    }
    const [first] = armed;
    return first ? { power: first, label: text.armed(BOOSTS[first].name) } : null;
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
  <div class="state">
    {#key status.power}<i in:land={{ duration: 420 }}><PowerImage name={status.power} /></i>{/key}
    <div class="words">
      <strong>{status.label}</strong>
      {#if status.detail}<small>{status.detail}</small>{/if}
    </div>
  </div>
{/if}

<style>
  .state {
    --power: calc(68 * var(--u));

    display: flex;
    align-items: center;
    gap: calc(12 * var(--u));
    min-width: 0;
    margin: calc(-6 * var(--u)) 0 calc(-6 * var(--u)) calc(-6 * var(--u));
    color: var(--streak);
    font-size: max(15px, calc(25 * var(--u)));
    line-height: 1.15;
  }

  .words {
    min-width: 0;
  }

  strong {
    display: block;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  small {
    display: block;
    overflow: hidden;
    margin-top: calc(3 * var(--u));
    color: var(--soft);
    font-size: max(13px, calc(19 * var(--u)));
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .state {
      --power: calc(34 * var(--u));

      gap: calc(6 * var(--u));
      margin: calc(-5 * var(--u)) 0;
      font-size: max(14px, calc(17 * var(--u)));
      white-space: nowrap;
    }

    small {
      display: none;
    }
  }

  :global([data-layout~='turned']) .state {
    --power: calc(26 * var(--u));

    margin: calc(2 * var(--u)) 0 calc(-6 * var(--u)) calc(-3 * var(--u));

    font-size: max(13px, calc(15 * var(--u)));
  }
</style>
