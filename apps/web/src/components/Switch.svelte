<script lang="ts" generics="Id extends string">
  import { prefersReducedMotion, Spring } from 'svelte/motion';

  interface Props {
    options: readonly { id: Id; title: string }[];
    label: string;
    value: Id;
    onpick: (id: Id) => void;
  }

  let { options, label, value, onpick }: Props = $props();

  const index = $derived(options.findIndex(({ id }) => id === value));
  const lens = new Spring(0, { stiffness: 0.16, damping: 0.68 });
  const edges = $derived.by(() => {
    const width = 100 / options.length;
    const pull = Math.min(Math.abs(lens.target - lens.current) * 0.12, 0.2);
    const left = Math.max(0, (lens.current - pull) * width);
    const right = Math.max(0, 100 - (lens.current + 1 + pull) * width);
    return `inset(calc(7 * var(--u)) calc(${right}% + 7 * var(--u)) calc(7 * var(--u)) calc(${left}% + 7 * var(--u)) round calc(40 * var(--u)))`;
  });

  $effect(() => {
    lens.set(index, { instant: prefersReducedMotion.current });
  });
</script>

<div class="switch" role="radiogroup" aria-label={label}>
  {#each options as option (option.id)}
    <button role="radio" aria-checked={option.id === value} onclick={() => onpick(option.id)}>
      {option.title}
    </button>
  {/each}
  <div class="lens" aria-hidden="true" style:clip-path={edges}>
    {#each options as option (option.id)}<span>{option.title}</span>{/each}
  </div>
</div>

<style>
  .switch {
    position: relative;
    display: flex;
    height: calc(78 * var(--u));
    border-radius: calc(48 * var(--u));
    background: var(--slab);
    box-shadow:
      inset 0 1px 0 var(--edge),
      inset 0 0 0 1px var(--hair);
    font-size: max(15px, calc(22 * var(--u)));
    font-weight: 500;
  }

  button,
  span {
    display: grid;
    place-items: center;
    width: calc(190 * var(--u));
    height: 100%;
    border-radius: inherit;
  }

  .lens {
    position: absolute;
    inset: 0;
    display: flex;
    background: var(--lens);
    color: var(--lens-ink);
    font-weight: 600;
    pointer-events: none;
  }

  :global([data-layout~='phone']) {
    button,
    span {
      flex: 1;
      width: auto;
      white-space: nowrap;
      font-size: max(13px, calc(20 * var(--u)));
    }
  }
</style>
