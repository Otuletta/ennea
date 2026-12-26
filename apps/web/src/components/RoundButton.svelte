<script lang="ts">
  import type { Snippet } from 'svelte';

  import Badge from './Badge.svelte';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props {
    icon?: IconName;
    label: string;
    badge?: number;
    onclick: (event: MouseEvent & { currentTarget: HTMLButtonElement }) => void;
    children?: Snippet;
  }

  let { icon, label, badge = 0, onclick, children }: Props = $props();
</script>

<button aria-label={label} title={label} {onclick}>
  {#if icon}<Icon name={icon} size={22} />{/if}
  {@render children?.()}
  {#if badge > 0}<Badge amount={badge} />{/if}
</button>

<style>
  button {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: max(40px, calc(54 * var(--u)));
    height: max(40px, calc(54 * var(--u)));
    border-radius: 50%;
    color: var(--soft);
    transition:
      background 0.2s ease,
      color 0.2s ease;
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip);
      color: var(--ink);
    }
  }

  :global([data-layout~='phone']) button {
    width: var(--bar);
    height: var(--bar);
  }
</style>
