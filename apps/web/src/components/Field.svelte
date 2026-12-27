<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends HTMLInputAttributes {
    value: string;
    focused?: boolean;
    large?: boolean;
  }

  let { value = $bindable(), focused = false, large = false, ...rest }: Props = $props();
</script>

<input
  class={{ large }}
  spellcheck="false"
  bind:value
  {@attach (field) => {
    if (focused) field.focus();
  }}
  {...rest}
/>

<style>
  input {
    width: 100%;
    height: max(46px, calc(72 * var(--u)));
    padding: 0 calc(30 * var(--u));
    border-radius: 999px;
    background: var(--chip);
    font-size: max(16px, calc(26 * var(--u)));
    outline: none;
    user-select: text;
    -webkit-user-select: text;
    transition: box-shadow 0.2s ease;
  }

  input::placeholder {
    color: var(--soft);
    opacity: 1;
  }

  input:focus {
    box-shadow: inset 0 0 0 2px var(--chosen);
  }

  input.large {
    height: calc(134 * var(--u));
    padding: 0;
    border-radius: 0;
    background: none;
    font-size: calc(98 * var(--u));
    font-weight: 300;
    letter-spacing: -0.05em;
  }

  .large:focus {
    box-shadow: 0 calc(3 * var(--u)) 0 var(--accent);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) input {
    height: max(48px, calc(60 * var(--u)));
    padding: 0 calc(24 * var(--u));
    font-size: max(16px, calc(20 * var(--u)));
  }

  :global([data-layout~='turned']) input {
    height: max(44px, calc(50 * var(--u)));
    padding: 0 calc(22 * var(--u));
    font-size: max(16px, calc(18 * var(--u)));
  }
</style>
