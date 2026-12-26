<script lang="ts">
  import { layout } from '../../../layout/layout.svelte';
  import type { Match } from '../../../room/match.svelte';
  import Rope from '../../../ropes/Rope.svelte';
  import { text } from '../../../text';

  let { match }: { match: Match } = $props();
</script>

<div
  class="duel"
  role="meter"
  aria-label={text.rope}
  aria-valuemin={-100}
  aria-valuemax={100}
  aria-valuenow={Math.round(match.pull * 100)}
  aria-valuetext={text.lead(match.lead)}
  style:--pull={match.pull}
>
  <div class="rope"><Rope name={layout.name === 'wide' ? 'pair-upright' : 'pair'} /></div>
</div>
<i class="middle" aria-hidden="true"></i>

<style>
  .duel {
    --size: max(calc(1380 * var(--u)), calc(100vh + 440 * var(--u)));

    position: absolute;
    top: calc(50% - var(--size) / 2);
    left: calc(50% + 640 * var(--u) - var(--size) * 0.1083);
    height: var(--size);
    pointer-events: none;
  }

  .rope {
    height: 100%;
    translate: 0 calc(var(--pull) * 210 * var(--u));
    transition: translate 0.6s var(--bounce);
  }

  .rope > :global(img) {
    display: block;
    height: 100%;
  }

  .middle {
    position: absolute;
    top: calc(50% - 6 * var(--u));
    left: calc(50% + 534 * var(--u));
    width: calc(12 * var(--u));
    height: calc(12 * var(--u));
    border-radius: 50%;
    background: var(--coral);
  }

  :global(:is([data-layout='tall'], [data-layout~='phone'])) {
    .duel {
      --size: min(calc(175 * var(--u)), calc((100% - 22 * var(--u)) * 1.5));

      top: calc(50% + 12 * var(--u) - var(--size) / 2);
      left: 50%;
      translate: -50%;
    }

    .rope {
      translate: calc(var(--pull) * -84 * var(--u)) 0;
    }

    .middle {
      display: none;
    }
  }
</style>
