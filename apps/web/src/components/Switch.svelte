<script lang="ts">
  interface Props {
    label: string;
    title?: string;
    isOn: boolean;
    disabled?: boolean;
    onchange: (isOn: boolean) => void;
  }

  let { label, title, isOn, disabled = false, onchange }: Props = $props();
</script>

<button role="switch" aria-checked={isOn} {title} {disabled} onclick={() => onchange(!isOn)}>
  <span>{label}</span><i></i>
</button>

<style>
  button {
    display: flex;
    align-items: center;
    gap: calc(14 * var(--u));
    min-height: max(32px, calc(44 * var(--u)));
    font-size: max(15px, calc(23 * var(--u)));
    line-height: 1.3;
    color: var(--faint);
    transition: color 0.25s ease;
  }

  button[aria-checked='true'] {
    font-weight: 600;
    color: var(--ink);
  }

  i {
    position: relative;
    flex: none;
    width: max(40px, calc(54 * var(--u)));
    height: max(24px, calc(32 * var(--u)));
    border-radius: 2em;
    background: var(--rule);
    transition: background 0.25s ease;
  }

  i::before {
    content: '';
    position: absolute;
    top: 3px;
    bottom: 3px;
    left: 3px;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--sheet-solid);
    transition: left 0.3s var(--bounce);
  }

  [aria-checked='true'] i {
    background: var(--mine);
  }

  [aria-checked='true'] i::before {
    left: calc(100% - max(18px, calc(32 * var(--u) - 6px)) - 3px);
  }

  button:disabled i {
    opacity: 0.6;
  }

  @media (hover: hover) {
    button:enabled:hover {
      color: var(--ink);
    }
  }

  :global([data-layout~='phone']) button {
    min-height: 44px;
    font-size: max(15px, calc(21 * var(--u)));
    color: var(--soft);
  }

  :global([data-layout~='phone']) button[aria-checked='true'] {
    color: var(--ink);
  }
</style>
