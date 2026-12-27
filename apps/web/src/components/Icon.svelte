<script lang="ts">
  import { ICONS, type IconName } from './icons';

  interface Props {
    name: IconName;
    size?: number;
    caption?: number;
  }

  let { name, size = 24, caption }: Props = $props();
</script>

<svg
  aria-hidden="true"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  style:--icon="calc({size} * var(--u))"
>
  {#if name === 'theme'}
    <circle cx="12" cy="12" r="8" />
    <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" stroke="none" />
  {:else}
    <path d={ICONS[name]} class={{ solid: name === 'playing' }} />
    {#if caption !== undefined}<text x="12" y="16.3">{caption}</text>{/if}
  {/if}
</svg>

<style>
  svg {
    display: block;
    flex: none;
    width: var(--icon);
    min-width: 18px;
  }

  .solid {
    fill: currentColor;
    stroke: none;
  }

  text {
    fill: currentColor;
    stroke: none;
    font-size: 8.4px;
    font-weight: 600;
    text-anchor: middle;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) svg {
    width: calc(var(--icon) * 0.88);
  }
</style>
