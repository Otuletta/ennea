<script lang="ts">
  import { router } from '../navigation/router.svelte';
  import { text } from '../text';
  import Logo from './Logo.svelte';

  export interface Exit {
    label: string;
    act: () => void;
    isOpen?: boolean;
    hasNews?: boolean;
  }

  const HOME: Exit = {
    get label() {
      return text.home;
    },
    act: () => router.go({ screen: 'home' }),
  };

  let { exit = HOME }: { exit?: Exit } = $props();
</script>

<div class="mark">
  <button aria-label={exit.label} title={exit.label} aria-expanded={exit.isOpen} onclick={exit.act}>
    <Logo />
    {#if exit.hasNews}<i></i>{/if}
  </button>
</div>

<style>
  .mark {
    --part: mark;
    --size: calc(56 * var(--u));

    flex: none;
  }

  button {
    position: relative;
    display: grid;
    place-items: center;
    width: max(44px, var(--size) + 8 * var(--u));
    height: max(44px, var(--size) + 8 * var(--u));
    margin-left: calc((var(--size) - max(44px, var(--size) + 8 * var(--u))) / 2);
    border-radius: 50%;
    transition: background 0.2s ease;
  }

  button > :global(svg) {
    width: var(--size);
  }

  i {
    position: absolute;
    right: 0;
    bottom: 0;
    width: calc(14 * var(--u));
    min-width: 10px;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--accent);
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip);
    }
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) .mark {
    --size: calc(38 * var(--u));
  }

  :global([data-layout='tall']) .mark {
    --size: calc(46 * var(--u));
  }
</style>
