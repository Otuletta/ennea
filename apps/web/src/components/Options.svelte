<script lang="ts" generics="Value extends string">
  import { prefersReducedMotion } from 'svelte/motion';

  interface Props {
    label: string;
    options: Record<Value, string>;
    value: Value;
    disabled?: boolean;
    onpick: (value: Value) => void;
  }

  let { label, options, value, disabled = false, onpick }: Props = $props();

  const MARGIN = 0.18;

  let list: HTMLElement;

  const entries = $derived(Object.entries(options) as [Value, string][]);

  $effect(() => {
    const chosen = list.querySelectorAll('button')[entries.findIndex(([id]) => id === value)];
    if (!chosen) return;
    const { scrollLeft, clientWidth } = list;
    const margin = clientWidth * MARGIN;
    const latest = chosen.offsetLeft - margin;
    const earliest = chosen.offsetLeft + chosen.offsetWidth + margin - clientWidth;
    list.scrollTo({
      left: Math.max(earliest, Math.min(latest, scrollLeft)),
      behavior: prefersReducedMotion.current ? 'instant' : 'smooth',
    });
  });
</script>

<div class="options" role="radiogroup" aria-label={label} bind:this={list}>
  <span class="label">{label}</span>
  {#each entries as [id, title] (id)}
    <button role="radio" aria-checked={id === value} {disabled} onclick={() => onpick(id)}>
      {title}
    </button>
  {/each}
</div>

<style>
  .options {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }

  .label {
    margin-bottom: calc(6 * var(--u));
    font-size: max(13px, calc(16 * var(--u)));
    color: var(--soft);
  }

  button {
    padding: calc(4 * var(--u)) 0;
    font-size: max(15px, calc(23 * var(--u)));
    line-height: 1.3;
    color: var(--faint);
    transition:
      color 0.25s ease,
      font-weight 0.25s ease,
      translate 0.3s var(--glide);
  }

  @media (hover: hover) {
    button:enabled:hover {
      color: var(--ink);
      translate: calc(-4 * var(--u));
    }
  }

  button[aria-checked='true'] {
    color: var(--ink);
    font-weight: 600;
  }

  :global([data-layout='tall']) {
    .options {
      position: relative;
      flex-flow: row wrap;
      align-items: baseline;
      column-gap: calc(22 * var(--u));
      padding-left: calc(82 * var(--u));
    }

    .label {
      position: absolute;
      top: calc(8 * var(--u));
      left: 0;
      margin: 0;
    }
  }

  :global([data-layout~='phone']) .label {
    display: none;
  }

  :global([data-layout~='upright']) {
    .options {
      position: relative;
      flex-direction: row;
      align-items: center;
      margin: 0 calc(-15 * var(--u));
      padding: 0 calc(30 * var(--u));
      overflow-x: auto;
      scrollbar-width: none;
      mask-image: linear-gradient(
        90deg,
        transparent,
        black calc(30 * var(--u)) calc(100% - 50 * var(--u)),
        transparent
      );
    }

    button {
      flex: none;
      min-height: max(44px, calc(56 * var(--u)));
      padding: 0 calc(14 * var(--u));
      font-size: max(15px, calc(21 * var(--u)));
      color: var(--soft);
    }

    button:first-of-type {
      padding-left: 0;
    }

    button[aria-checked='true'] {
      font-weight: 700;
      color: var(--ink);
    }
  }

  :global([data-layout~='turned']) button {
    min-width: 44px;
    min-height: min(44px, calc((100dvh - 44px - 48 * var(--u)) / 6));
    padding: 0;
    text-align: right;
  }

  :global([data-layout~='turned'] dialog) {
    .options {
      flex-direction: row;
      justify-content: space-between;
      padding: 0 calc(16 * var(--u));
    }

    button {
      min-height: 44px;
      font-size: max(13px, calc(19 * var(--u)));
    }
  }
</style>
