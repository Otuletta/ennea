<script lang="ts">
  import { untrack } from 'svelte';

  import Rope from '../../ropes/Rope.svelte';

  interface Props {
    titles: string[];
    last: number;
    isBack: boolean;
    onopen: (section: number) => void;
  }

  let { titles, last, isBack, onopen }: Props = $props();

  function comeBack(list: HTMLElement) {
    if (isBack) list.querySelectorAll('button')[last]?.focus();
  }
</script>

<div class="scroller" style:--rows={titles.length} style:--last={last}>
  <nav {@attach (list) => untrack(() => comeBack(list))}>
    <div class="rope" aria-hidden="true">
      <Rope name="end-upright" />
      <i></i>
    </div>
    {#each titles as title, index (index)}
      <button onclick={() => onopen(index)}>{title}</button>
    {/each}
  </nav>
</div>

<style>
  .scroller {
    --row: max(44px, calc(72 * var(--u)));
    --thick: calc(44 * var(--u));

    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(50cqw - 70 * var(--u));
    display: flex;
    flex-direction: column;
    width: calc(710 * var(--u));
    padding: calc(40 * var(--u)) 0;
    overflow: hidden auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    pointer-events: auto;
  }

  nav {
    position: relative;
    flex: none;
    margin: auto 0;
    padding-left: calc(110 * var(--u));
  }

  button {
    display: block;
    width: 100%;
    height: var(--row);
    font-size: max(16px, calc(34 * var(--u)));
    line-height: 1.15;
    letter-spacing: -0.01em;
    text-align: left;
    white-space: nowrap;
    transition: translate 0.25s var(--glide);
  }

  @media (hover: hover) {
    button:hover {
      translate: calc(6 * var(--u));
    }
  }

  .rope {
    position: absolute;
    top: 0;
    bottom: calc(18 * var(--u));
    left: calc(60 * var(--u));
    width: 0;
  }

  .rope > :global(img) {
    position: absolute;
    bottom: calc(-0.6 * var(--thick));
    left: calc(-1.125 * var(--thick));
    width: calc(2.25 * var(--thick));
    height: calc(27 * var(--thick));
  }

  i {
    position: absolute;
    top: calc((var(--last) + 0.5) * var(--row));
    left: calc(-0.43 * var(--thick));
    width: calc(0.86 * var(--thick));
    height: calc(0.3 * var(--thick));
    border-radius: calc(3 * var(--u));
    background: var(--coral);
    translate: 0 -50%;
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .scroller {
      --row: clamp(
        44px,
        calc((100cqh - var(--top) - var(--bottom) - 270 * var(--u)) / var(--rows)),
        calc(70 * var(--u))
      );
      --thick: calc(30 * var(--u));
      --head: calc(var(--top) + max(44px, 48 * var(--u)));

      position: relative;
      z-index: -1;
      left: auto;
      flex: 1 1 0;
      width: auto;
      min-height: 0;
      margin: calc(-1 * var(--head)) calc(-24 * var(--u)) calc(6 * var(--u)) 0;
      padding: calc(var(--head) + 14 * var(--u)) 0 calc(20 * var(--u));
      mask:
        linear-gradient(#000 calc(100% - 22 * var(--u)), transparent) right / calc(70 * var(--u))
          100% no-repeat,
        linear-gradient(
          transparent var(--head),
          #000 calc(var(--head) + 14 * var(--u)) calc(100% - 22 * var(--u)),
          transparent
        );
    }

    nav {
      margin: 0;
      padding: 0;
    }

    .rope {
      right: calc(46 * var(--u));
      left: auto;
      bottom: calc(14 * var(--u));
    }

    button {
      width: calc(300 * var(--u));
      font-size: max(16px, calc(21 * var(--u)));
    }
  }

  :global([data-layout~='turned']) .scroller {
    --row: clamp(40px, calc((100cqh - 14 * var(--u)) / var(--rows)), calc(60 * var(--u)));
    --thick: calc(26 * var(--u));

    left: calc(50cqw - 60 * var(--u));
    width: calc(400 * var(--u));
    padding: calc(4 * var(--u)) 0 calc(10 * var(--u));
    mask-image: linear-gradient(#000 calc(100% - 12 * var(--u)), transparent);

    & nav {
      padding-left: calc(60 * var(--u));
    }

    & .rope {
      left: calc(24 * var(--u));
      bottom: 10px;
    }

    & button {
      font-size: max(16px, calc(19 * var(--u)));
    }
  }
</style>
