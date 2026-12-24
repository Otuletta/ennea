<script lang="ts">
  import Icon from '../../components/Icon.svelte';

  let { label, onclick }: { label: string; onclick: () => void } = $props();
</script>

<button {onclick}>{label}<Icon name="play" size={28} /></button>

<style>
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(12 * var(--u));
    height: calc(72 * var(--u));
    padding: 0 calc(38 * var(--u)) 0 calc(44 * var(--u));
    border-radius: calc(48 * var(--u));
    background: var(--lens);
    color: var(--lens-ink);
    font-size: max(16px, calc(26 * var(--u)));
    font-weight: 600;
    white-space: nowrap;
    box-shadow: 0 calc(18 * var(--u)) calc(46 * var(--u)) calc(-14 * var(--u)) var(--shade);
    transition: transform 0.35s var(--bounce);
  }

  button :global(path) {
    fill: currentColor;
  }

  @media (hover: hover) {
    button:hover {
      transform: scale(1.035);
    }
  }

  button:active {
    transform: scale(0.97);
  }

  :global([data-layout~='turned']) button {
    height: max(44px, calc(54 * var(--u)));
    padding: 0 calc(18 * var(--u)) 0 calc(22 * var(--u));
    font-size: max(15px, calc(20 * var(--u)));
  }

  :global([data-layout~='upright']) button {
    height: max(50px, calc(78 * var(--u)));
    font-size: max(17px, calc(27 * var(--u)));
  }
</style>
