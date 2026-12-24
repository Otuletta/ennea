<script lang="ts">
  import Icon, { type IconName } from './Icon.svelte';

  interface Props {
    icon: IconName;
    label: string;
    onclick: (event: MouseEvent & { currentTarget: HTMLButtonElement }) => void;
  }

  let { icon, label, onclick }: Props = $props();
</script>

<button aria-label={label} title={label} {onclick}><Icon name={icon} size={22} /></button>

<style>
  button {
    display: grid;
    place-items: center;
    width: max(40px, calc(54 * var(--u)));
    height: max(40px, calc(54 * var(--u)));
    border-radius: 50%;
    color: var(--soft);
    transition:
      background 0.2s ease,
      color 0.2s ease;
  }

  button:hover {
    background: var(--chip);
    color: var(--ink);
  }
</style>
