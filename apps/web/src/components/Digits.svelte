<script lang="ts">
  import { CENTER, DIGITS, distance } from '../play/cells';
  import { cellsBehind } from '../play/hints';
  import type { Play } from '../play/play.svelte';
  import { dissolve, land } from './transitions';

  const ENTRANCE = 900;
  const ENTRANCE_STEP = 70;

  let { play, inLens = false }: { play: Play; inLens?: boolean } = $props();

  let entering = $state(true);

  const won = $derived(play.phase === 'solved');
  const step = $derived(play.hint?.type === 'deduce' ? play.hint.step : null);
  const matching = $derived(
    !inLens &&
      !play.isDark &&
      (play.phase === 'playing' || play.phase === 'review') &&
      step?.conclusion.type !== 'eliminate',
  );
  const lastPlaced = $derived(play.waves.at(-1)?.origin ?? play.selected);
  const relevant = $derived(step ? cellsBehind(step, play) : null);
  const covered = $derived(
    step?.conclusion.type === 'eliminate'
      ? new Set(
          [...step.evidence.candidates, ...step.conclusion.candidates].map(
            ({ cell, digit }) => cell * 10 + digit,
          ),
        )
      : new Set<number>(),
  );

  $effect(() => {
    if (play.round === 0) return;
    entering = true;
    const timer = setTimeout(() => (entering = false), ENTRANCE);
    return () => clearTimeout(timer);
  });

  function delayOf(cell: number): number {
    return entering ? distance(cell, CENTER) * ENTRANCE_STEP : 0;
  }
</script>

<div class={['digits', { inLens, won }]} aria-hidden="true">
  {#each play.board as square, cell (cell)}
    <div
      class={[
        'square',
        {
          aside: relevant !== null && !relevant.has(cell),
          match: matching && play.digit !== null && play.digitAt(cell) === play.digit,
        },
      ]}
      style:--by={play.tintOf(cell)}
      style:--after="{won ? Math.round(distance(cell, lastPlaced) * 70) : 0}ms"
    >
      {#if square.kind === 'notes'}
        {#if square.value.length > 0}
          <div class="notes" out:dissolve>
            {#each DIGITS as digit (digit)}
              <span
                class={{
                  noted: square.value.includes(digit) && !covered.has(cell * 10 + digit),
                  twin: digit === play.digit,
                }}
              >
                {digit}
              </span>
            {/each}
          </div>
        {/if}
        {#if play.ghosts.has(cell)}
          <span class="digit ghost" in:land out:dissolve>{play.ghosts.get(cell)}</span>
        {/if}
      {:else}
        {#key `${play.round}.${square.value}`}
          <span
            class={[
              'digit',
              {
                mine: square.kind === 'filled',
                twin: square.value === play.digit,
                wrong: play.wrong.includes(cell),
              },
            ]}
            in:land={{ delay: delayOf(cell) }}
            out:dissolve
          >
            {square.value}
          </span>
        {/key}
      {/if}
    </div>
  {/each}
</div>

<style>
  .digits {
    display: grid;
    grid-template: repeat(9, 1fr) / repeat(9, 1fr);
    height: 100%;
    font-size: calc(35 * var(--u));
    line-height: 1;
    color: var(--rest);
  }

  .square {
    display: grid;
    place-items: center;
    transition: opacity 0.35s ease;
  }

  .square > * {
    grid-area: 1 / 1;
  }

  .square::before {
    content: '';
    grid-area: 1 / 1;
    width: 84%;
    height: 84%;
    border-radius: calc(20 * var(--u));
    background: var(--twin);
    box-shadow: inset 0 0 0 calc(1.5 * var(--u)) var(--twin-rim);
    opacity: 0;
    transform: scale(0.7);
    transition:
      opacity 0.22s ease,
      transform 0.32s var(--bounce);
  }

  .match::before {
    opacity: 1;
    transform: none;
  }

  .aside {
    opacity: 0.28;
  }

  .digit {
    z-index: 0;
    color: var(--ink);
    transition:
      color 0.3s ease var(--after),
      font-weight 0.3s ease var(--after),
      text-shadow 0.3s ease var(--after);
  }

  .mine {
    color: var(--by, var(--mine));
    font-weight: 600;
  }

  .digit.twin,
  .won .digit {
    font-weight: 700;
  }

  .won .digit {
    text-shadow: var(--glow);
  }

  .digit.wrong {
    color: var(--wrong);
    text-shadow: none;
  }

  .notes {
    display: grid;
    grid-template: repeat(3, 1fr) / repeat(3, 1fr);
    place-items: center;
    width: 80%;
    height: 80%;
    font-size: calc(16 * var(--u));
    font-weight: 500;
  }

  .notes span {
    opacity: 0;
    transform: scale(0.3);
    transition:
      opacity 0.2s ease,
      color 0.2s ease,
      transform 0.28s var(--bounce);
  }

  .notes .noted {
    opacity: 1;
    transform: none;
  }

  .notes .twin {
    color: var(--ink);
    font-weight: 750;
  }

  .inLens {
    font-size: calc(41 * var(--u));
    color: var(--lens-ink);
  }

  .inLens .digit,
  .inLens .notes .twin {
    color: var(--lens-ink);
    text-shadow: none;
  }

  .inLens .digit.wrong {
    color: var(--wrong-focus);
  }

  .inLens .notes {
    width: 66%;
    height: 66%;
    font-size: calc(16 * var(--u));
  }

  .inLens .aside {
    opacity: 1;
  }

  .digit.ghost {
    animation: breathe 1.8s ease-in-out infinite alternate;
  }

  :global([data-layout~='phone']) {
    .digits {
      font-size: calc(41 * var(--u));
    }

    .inLens {
      font-size: calc(45 * var(--u));
    }

    .notes,
    .inLens .notes {
      font-size: calc(20 * var(--u));
      font-weight: 600;
    }

    .notes {
      width: 88%;
      height: 88%;
    }

    .inLens .notes {
      width: 72%;
      height: 72%;
    }
  }

  @keyframes breathe {
    from {
      color: color-mix(in srgb, var(--lens-ink) 34%, transparent);
    }
    to {
      color: color-mix(in srgb, var(--lens-ink) 68%, transparent);
    }
  }
</style>
