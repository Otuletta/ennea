<script lang="ts">
  import type { Snippet } from 'svelte';

  import { text } from '../text';
  import Logo from './Logo.svelte';

  let { middle, children }: { middle?: Snippet; children: Snippet } = $props();
</script>

<header>
  <div class="mark" role="img" aria-label={text.title}><Logo /></div>
  {@render middle?.()}
  <div class="corner">{@render children()}</div>
</header>

<style>
  header {
    position: relative;
    z-index: 4;
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    height: max(56px, calc(96 * var(--u)));
    padding: 0 calc(44 * var(--u)) 0 calc(56 * var(--u));
  }

  .mark {
    --part: mark;

    width: max(30px, calc(36 * var(--u)));
  }

  .corner {
    --part: corner;

    display: flex;
  }

  .corner > :global([data-tip]:last-child)::after {
    right: 0;
    left: auto;
    translate: none;
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) header {
    height: calc(58 * var(--u));
    padding: 0 calc(6 * var(--u)) 0 calc(18 * var(--u));
  }

  :global([data-layout~='upright']) .mark {
    width: calc(30 * var(--u));
  }

  :global([data-layout~='turned']) header {
    height: max(44px, calc(50 * var(--u)));
  }
</style>
