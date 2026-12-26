<script lang="ts">
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props {
    icon: IconName;
    label: string;
    tip: string;
    onclick: () => void;
  }

  let { icon, label, tip, onclick }: Props = $props();
</script>

<h1>
  <button title={tip} {onclick}>
    <span>{label}</span>
    <Icon name={icon} size={22} />
  </button>
</h1>

<style>
  h1 {
    margin: 0;
    overflow: hidden;
    font: inherit;
  }

  button {
    display: flex;
    align-items: center;
    gap: 0.4em;
    max-width: 100%;
    white-space: nowrap;
    transition: color 0.2s ease;
  }

  button:hover {
    color: var(--ink);
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :global([data-layout~='phone']) button {
    min-height: var(--bar);
  }
</style>
