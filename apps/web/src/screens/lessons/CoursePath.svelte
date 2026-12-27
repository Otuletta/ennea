<script lang="ts">
  import { LESSONS, type Technique } from '@sudoku/model';

  import Icon from '../../components/Icon.svelte';
  import Side from '../../components/Side.svelte';
  import { learntLessons } from '../../lessons/learnt.svelte';
  import { courseText } from '../../text';

  let { lesson = $bindable() }: { lesson: Technique } = $props();
</script>

<Side>
  <div class="path" role="group" aria-label={courseText.left(LESSONS.length - learntLessons.count)}>
    {#each LESSONS as at, index (at)}
      {const isLearnt = $derived(learntLessons.has(at))}
      <button
        class={{ learnt: isLearnt, closed: !learntLessons.isOpen(at) }}
        aria-label={courseText.state(at, isLearnt, learntLessons.isOpen(at))}
        aria-pressed={at === lesson}
        onclick={() => (lesson = at)}
      >
        {index + 1}
        {#if isLearnt}<i><Icon name="check" size={18} /></i>{/if}
      </button>
    {/each}
  </div>
</Side>

<style>
  .path {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: calc(16 * var(--u));
  }

  button {
    position: relative;
    display: grid;
    place-items: center;
    height: calc(100 * var(--u));
    border-radius: calc(24 * var(--u));
    background: var(--chip);
    font-size: max(16px, calc(32 * var(--u)));
    font-variant-numeric: tabular-nums;
    line-height: 1;
    transition: background 0.25s ease;
  }

  .closed {
    color: var(--soft);
  }

  .learnt {
    background: var(--same);
    color: var(--same-ink);
  }

  i {
    position: absolute;
    right: 8%;
    bottom: 8%;
  }

  @media (hover: hover) {
    button:hover {
      background: var(--chip-lit);
    }
  }

  button[aria-pressed='true'] {
    background: var(--fill);
    color: var(--on);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .path {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: calc(8 * var(--u));
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) button {
    height: max(44px, calc(60 * var(--u)));
    border-radius: calc(18 * var(--u));
    font-size: max(16px, calc(20 * var(--u)));
  }

  :global([data-layout~='turned']) .path {
    gap: calc(8 * var(--u));
  }
</style>
