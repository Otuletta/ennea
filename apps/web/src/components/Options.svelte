<script lang="ts" generics="Value extends string">
  interface Props {
    label: string;
    options: Record<Value, string>;
    value: Value;
    disabled?: boolean;
    onpick: (value: Value) => void;
  }

  let { label, options, value, disabled = false, onpick }: Props = $props();

  const entries = $derived(Object.entries(options) as [Value, string][]);
</script>

<div class="options" role="radiogroup" aria-label={label}>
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

  button:enabled:hover {
    color: var(--ink);
    translate: calc(-4 * var(--u));
  }

  button[aria-checked='true'] {
    color: var(--ink);
    font-weight: 600;
  }

  @media (max-aspect-ratio: 11/10) {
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
</style>
