<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import { Sharing } from '../../components/sharing.svelte';
  import { COPY_LABELS, text } from '../../text/es';

  let { code }: { code: string } = $props();

  const sharing = new Sharing();
  const label = $derived(sharing.state === 'idle' ? text.copyCode : COPY_LABELS[sharing.state]);
</script>

<button onclick={() => sharing.copy(code)}>
  <Icon name={sharing.state === 'done' ? 'check' : 'copy'} size={20} />
  <span aria-live="polite">{label}</span>
</button>

<style>
  button {
    display: flex;
    align-items: center;
    gap: calc(7 * var(--u));
    min-height: max(36px, calc(40 * var(--u)));
    padding: 0 calc(14 * var(--u));
    border-radius: calc(30 * var(--u));
    background: var(--chip);
    font-size: max(13px, calc(17 * var(--u)));
    font-weight: 550;
    white-space: nowrap;
    color: var(--ink);
    transition: transform 0.28s var(--bounce);
  }

  @media (hover: hover) {
    button:hover {
      transform: scale(1.04);
    }
  }

  button:active {
    transform: scale(0.97);
  }

  :global([data-layout~='phone']) button {
    min-height: max(41px, calc(48 * var(--u)));
  }

  @container (max-width: 170px) {
    button {
      padding: 0 calc(20 * var(--u));
    }

    span {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  }
</style>
