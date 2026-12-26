<script lang="ts">
  import Icon from '../../components/Icon.svelte';
  import type { Room } from '../../room/room.svelte';
  import { LEVELS, MODES, text } from '../../text/es';
  import { powersText } from '../../text/powers';

  interface Props {
    room: Room;
    detail: string;
    onopen: () => void;
  }

  let { room, detail, onopen }: Props = $props();

  const choices = $derived([
    {
      label: room.settings.powers ? powersText.withPowers(text.mode) : text.mode,
      value: MODES[room.settings.mode],
    },
    { label: text.level, value: LEVELS[room.settings.level] },
  ]);
</script>

<div class="setup companion">
  {#each choices as { label, value } (label)}
    <svelte:element
      this={room.isHost ? 'button' : 'div'}
      class="choice"
      role={room.isHost ? undefined : 'presentation'}
      onclick={() => room.isHost && onopen()}
    >
      <small>{label}</small>
      <span>
        {value}{#if room.isHost}<Icon name="chevron" size={26} />{/if}
      </span>
    </svelte:element>
  {/each}
  <p>{detail}</p>
</div>

<style>
  .setup {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-self: start;
    gap: calc(12 * var(--u));
  }

  .choice {
    height: calc(80 * var(--u));
    padding: 0 calc(22 * var(--u));
    border-radius: calc(28 * var(--u));
    text-align: left;
  }

  div.choice {
    padding: 0 calc(15 * var(--u));
  }

  button.choice {
    background: var(--key-ground);
  }

  small {
    display: block;
    font-size: max(12px, calc(16 * var(--u)));
    line-height: 1.4;
    color: var(--soft);
  }

  span {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: max(16px, calc(26 * var(--u)));
    font-weight: 500;
    line-height: 1.2;
    white-space: nowrap;
  }

  p {
    grid-column: span 2;
    margin: 0;
    padding: 0 calc(15 * var(--u));
    font-size: max(13px, calc(19 * var(--u)));
    line-height: 1.35;
    color: var(--soft);
    text-wrap: pretty;
  }

  :global([data-layout~='turned']) {
    .setup {
      grid-template-columns: minmax(0, 1fr);
    }

    .choice {
      height: calc(72 * var(--u));
    }

    p {
      grid-column: auto;
    }
  }
</style>
