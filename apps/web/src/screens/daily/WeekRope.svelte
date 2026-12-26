<script lang="ts">
  import { WEEK, weekdayOf } from '../../daily/calendar';
  import { dailyRecord } from '../../daily/record.svelte';
  import { layout } from '../../layout/layout.svelte';
  import Rope from '../../ropes/Rope.svelte';
  import { dailyText } from '../../text';

  const SHAPES = {
    flat: {
      bindings: [0.4322, 0.4746, 0.5168, 0.5596, 0.6018, 0.6442],
      toward: 'right',
      strand: '83.2% 0 9.3%',
    },
    upright: {
      bindings: [0.2943, 0.34, 0.386, 0.432, 0.4775, 0.522],
      toward: 'bottom',
      strand: '0 82% 0 10.8%',
    },
  };
  const HALF_GAP = 0.021;

  let { day, forgiven }: { day: number; forgiven: ReadonlySet<number> } = $props();

  const shape = $derived(layout.isStacked ? 'upright' : 'flat');
  const days = $derived(
    SHAPES[shape].bindings.map((at, index) => {
      const date = day - WEEK.length + 1 + index;
      return {
        at,
        letter: dailyText.weekdays[weekdayOf(date)]!,
        isTied: dailyRecord.stateOf(date) === 'solved' || forgiven.has(date),
      };
    }),
  );
  const mask = $derived.by(() => {
    const windows = days
      .filter(({ isTied }) => isTied)
      .map(({ at }) => {
        const [from, to] = [percent(at - HALF_GAP), percent(at + HALF_GAP)];
        return `transparent ${from}, #000 ${from}, #000 ${to}, transparent ${to}`;
      });
    return `linear-gradient(to ${SHAPES[shape].toward}, ${windows.join(', ')})`;
  });

  function percent(part: number): string {
    return `${(part * 100).toFixed(2)}%`;
  }
</script>

<div class="rope" aria-hidden="true">
  <div class="week">
    <Rope name="day-{shape}" />
    {#if days.some(({ isTied }) => isTied)}
      <Rope
        name="day-tied-{shape}"
        style="mask-image: {mask}; clip-path: inset({SHAPES[shape].strand})"
      />
    {/if}
  </div>
  {#each days as { at, letter, isTied } (at)}
    <span class={{ tied: isTied }} style:--at={percent(at)}>{letter}</span>
  {/each}
</div>

<style>
  .rope {
    --wide: calc(2100 * var(--u));
    --high: calc(672 * var(--u));

    position: absolute;
    top: calc(50cqh - 432 * var(--u));
    left: calc(50cqw + 318 * var(--u) - 0.829 * var(--wide));
    width: var(--wide);
    height: var(--high);
  }

  .week,
  .week > :global(img) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  span {
    position: absolute;
    top: 94%;
    left: var(--at);
    color: var(--faint);
    font-size: max(13px, calc(26 * var(--u)));
    line-height: 1.1;
    translate: -50%;
  }

  .tied {
    color: var(--ink);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) .rope {
    --wide: calc(430 * var(--u));
    --high: calc(645 * var(--u));

    top: calc(min(0px, 100cqh - 800 * var(--u)) - 26 * var(--u));
    left: calc(50cqw - var(--wide) / 2);
  }

  :global(:is([data-layout='tall'], [data-layout~='upright'])) {
    .week {
      transform: scaleX(-1) translateX(6.51%);
    }

    span {
      top: var(--at);
      left: 88.6%;
      font-size: max(13px, calc(16 * var(--u)));
      line-height: 1;
      translate: -50% -50%;
    }
  }

  :global([data-layout='tall']) .rope {
    --wide: calc(495 * var(--u));
    --high: calc(742 * var(--u));
  }

  :global([data-layout~='turned']) .rope {
    --wide: calc(1031 * var(--u));
    --high: calc(330 * var(--u));

    top: calc(50cqh - 220 * var(--u));
    left: calc(50cqw + 214 * var(--u) - 0.829 * var(--wide));
  }

  :global([data-layout~='turned']) span {
    font-size: max(13px, calc(15 * var(--u)));
  }
</style>
