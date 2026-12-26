<script lang="ts">
  interface Props {
    label: string;
    title?: string;
    isOn: boolean;
    disabled?: boolean;
    bare?: boolean;
    onchange: (isOn: boolean) => void;
  }

  let { label, title, isOn, disabled = false, bare = false, onchange }: Props = $props();
</script>

<button
  role="switch"
  aria-checked={isOn}
  aria-label={bare ? label : undefined}
  {title}
  {disabled}
  onclick={() => onchange(!isOn)}
>
  {#if !bare}<span>{label}</span>{/if}
  <i></i>
</button>

<style>
  button {
    --height: max(28px, calc(40 * var(--u)));

    display: flex;
    align-items: center;
    gap: calc(16 * var(--u));
    min-height: max(44px, calc(46 * var(--u)));
    font-size: max(15px, calc(25 * var(--u)));
    line-height: 1.2;
    white-space: nowrap;
  }

  i {
    position: relative;
    flex: none;
    width: calc(var(--height) * 1.86);
    height: var(--height);
    border-radius: 999px;
    background: var(--chip-lit);
    transition: background 0.25s ease;
  }

  i::before {
    content: '';
    position: absolute;
    inset: 12% auto 12% 7%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--ink);
    transition:
      translate 0.3s var(--glide),
      background 0.25s ease;
  }

  [aria-checked='true'] i {
    background: var(--fill);
  }

  [aria-checked='true'] i::before {
    background: var(--on);
    translate: calc(var(--height) * 0.84);
  }

  button:disabled i {
    opacity: 0.5;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) button {
    --height: max(28px, calc(33 * var(--u)));

    gap: calc(10 * var(--u));
    font-size: max(15px, calc(18 * var(--u)));
  }
</style>
