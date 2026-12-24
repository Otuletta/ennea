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
    home: 'M4.5 11 12 4.5l7.5 6.5M6.5 9.5V19h11V9.5',
    leave: 'M10 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19H10M14.5 8l4 4-4 4M18.5 12H9.5',
    ping: 'M12 12h.01M8.8 15.2a4.5 4.5 0 0 1 0-6.4M15.2 8.8a4.5 4.5 0 0 1 0 6.4M6 18a8.5 8.5 0 0 1 0-12M18 6a8.5 8.5 0 0 1 0 12',
    plus: 'M12 6v12M6 12h12',
    check: 'm5.5 12.5 4.2 4.2L18.5 8',
    link: 'M10.5 13.5a3.8 3.8 0 0 0 5.4 0l2.9-2.9a3.8 3.8 0 0 0-5.4-5.4l-.9.9M13.5 10.5a3.8 3.8 0 0 0-5.4 0l-2.9 2.9a3.8 3.8 0 0 0 5.4 5.4l.9-.9',
    share:
      'M12 14.5V4M8.2 7.6 12 3.8l3.8 3.8M7.5 10.5H6A1.5 1.5 0 0 0 4.5 12v6.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5h-1.5',
    person:
      'M12 12a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6ZM4.8 19.5c.9-3 3.7-4.8 7.2-4.8s6.3 1.8 7.2 4.8',
    replay: 'M5 12a7 7 0 1 0 2.2-5.1M7 3.5v3.7h3.7',
  };

  export type IconName = keyof typeof PATHS | 'theme';
</script>

<script lang="ts">
  let { name, size = 24 }: { name: IconName; size?: number } = $props();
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
