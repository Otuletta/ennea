<script lang="ts" module>
  const PATHS = {
    hint: 'M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.55 1.1 1.35 1.1 2.2h5c0-.85.4-1.65 1.1-2.2A6 6 0 0 0 12 3Z',
    notes:
      'm4.5 19.5.9-4L16.2 4.7a1.8 1.8 0 0 1 2.6 0l.5.5a1.8 1.8 0 0 1 0 2.6L8.5 18.6l-4 .9ZM14 7l3 3',
    erase:
      'M9.2 5h9.3A1.5 1.5 0 0 1 20 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9.2L3.5 12 9.2 5ZM11.5 9.5l5 5M16.5 9.5l-5 5',
    undo: 'M8.5 5 4.5 9l4 4M4.5 9h9.5a5 5 0 0 1 0 10H9',
    pause: 'M9 6v12M15 6v12',
    play: 'M8.5 5.5v13l10-6.5-10-6.5Z',
    chevron: 'm7 10 5 5 5-5',
    close: 'm7 7 10 10M17 7 7 17',
  };
</script>

<script lang="ts">
  type Name = keyof typeof PATHS | 'theme';

  let { name, size = 24 }: { name: Name; size?: number } = $props();
</script>

<svg
  aria-hidden="true"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.6"
  stroke-linecap="round"
  stroke-linejoin="round"
  style:width="calc({size} * var(--u))"
>
  {#if name === 'theme'}
    <circle cx="12" cy="12" r="8" />
    <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" stroke="none" />
  {:else}
    <path d={PATHS[name]} />
  {/if}
</svg>

<style>
  svg {
    display: block;
    min-width: 16px;
  }
</style>
