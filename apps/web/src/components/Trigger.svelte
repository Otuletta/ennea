<script lang="ts">
  import Icon from './Icon.svelte';

  interface Props {
    shown: string;
    label: string;
    disabled?: boolean;
    expanded?: boolean;
    element?: HTMLButtonElement;
    onclick: () => void;
  }

  let {
    shown,
    label,
    disabled = false,
    expanded,
    element = $bindable(),
    onclick,
  }: Props = $props();
</script>

<button bind:this={element} aria-expanded={expanded} aria-label={label} {disabled} {onclick}>
  <span>{shown}</span>
  {#if !disabled}<Icon name="chevron" size={25} />{/if}
</button>

<style>
  button {
    display: flex;
    align-items: center;
    gap: calc(7 * var(--u));
    min-width: 44px;
    max-width: 100%;
    min-height: max(44px, calc(46 * var(--u)));
    font-size: var(--trigger-size, max(15px, calc(25 * var(--u))));
    line-height: 1.2;
    white-space: nowrap;
  }

  span {
    padding-right: 0.06em;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  button > :global(svg) {
    transition: rotate 0.3s var(--glide);
  }

  [aria-expanded='true'] > :global(svg) {
    rotate: 180deg;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) button {
    gap: calc(3 * var(--u));
    font-size: var(--trigger-size, max(15px, calc(18 * var(--u))));

    & > :global(svg) {
      flex: none;
      width: max(18px, calc(24 * var(--u)));
      height: auto;
    }
  }
</style>
