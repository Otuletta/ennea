<script lang="ts">
  import Icon, { type IconName } from './Icon.svelte';

  interface Props {
    icon: IconName;
    label: string;
    disabled?: boolean;
    pressed?: boolean;
    onclick: () => void;
  }

  let { icon, label, disabled = false, pressed, onclick }: Props = $props();
</script>

<button class={{ on: pressed }} aria-pressed={pressed} {disabled} {onclick}>
  <span>{label}</span><i><Icon name={icon} /></i>
</button>

<style>
  button {
    display: flex;
    align-items: center;
    gap: calc(16 * var(--u));
    border-radius: calc(30 * var(--u));
    font-size: max(13px, calc(17 * var(--u)));
    color: var(--soft);
    transition:
      color 0.2s ease,
      opacity 0.3s ease;
  }

  i {
    display: grid;
    place-items: center;
    width: max(40px, calc(54 * var(--u)));
    height: max(40px, calc(54 * var(--u)));
    border-radius: 50%;
    background: var(--chip);
    color: var(--ink);
    box-shadow: inset 0 1px 0 var(--hair);
    transition:
      background 0.25s ease,
      color 0.25s ease,
      transform 0.28s var(--bounce);
  }

  .on {
    color: var(--ink);
  }

  @media (hover: hover) {
    button:enabled:hover {
      color: var(--ink);
    }

    button:enabled:hover i {
      transform: scale(1.07);
    }
  }

  button:enabled:active i {
    transform: scale(0.94);
  }

  .on i {
    background: var(--lens);
    color: var(--lens-ink);
  }

  button:disabled {
    opacity: 0.38;
  }

  :global([data-layout='tall']) {
    button {
      flex-direction: column-reverse;
      gap: calc(8 * var(--u));
      width: calc(150 * var(--u));
    }
  }

  :global([data-layout~='phone']) {
    button {
      flex-direction: column-reverse;
      justify-content: center;
      gap: calc(6 * var(--u));
      font-size: max(12px, calc(16 * var(--u)));
      line-height: 1.2;
    }

    i {
      width: max(44px, calc(62 * var(--u)));
      height: max(44px, calc(62 * var(--u)));
      background: var(--key-ground);
    }

    .on i {
      background: var(--lens);
    }
  }
</style>
