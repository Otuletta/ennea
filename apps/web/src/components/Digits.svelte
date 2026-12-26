<script lang="ts">
  import { CENTER, DIGITS, columnOf, distance, rowOf, shiftOf } from '../play/cells';
  import { cellsBehind } from '../play/hints';
  import type { Play } from '../play/play.svelte';
  import { dissolve, land } from './transitions';

  const ENTRANCE = 900;
  const ENTRANCE_STEP = 70;

  interface Props {
    play: Play;
    aimed: number | null;
    isBlank?: boolean;
  }

  let { play, aimed, isBlank = false }: Props = $props();

  let entering = $state(true);

  const won = $derived(play.phase === 'solved');
  const step = $derived(play.hint?.type === 'deduce' ? play.hint.step : null);
  const matching = $derived(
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

<div class={['digits', { won }]} aria-hidden="true">
  {#each play.board as square, cell (cell)}
    <div
      class={[
        'square',
        {
          aimed: cell === aimed,
          aside: relevant !== null && !relevant.has(cell),
          match: matching && !isBlank && play.digit !== null && play.digitAt(cell) === play.digit,
        },
      ]}
      data-square={cell}
      style:--by={play.inkOf(cell)}
      style:--wash={play.washOf(cell)}
      style:left="{shiftOf(columnOf(cell))}%"
      style:top="{shiftOf(rowOf(cell))}%"
      style:--after="{won ? Math.round(distance(cell, lastPlaced) * 70) : 0}ms"
    >
      {#if square.kind === 'notes' && !isBlank}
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
      {:else if square.kind !== 'notes' && !isBlank}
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
    position: absolute;
    inset: 0;
    display: grid;
    grid-template: repeat(9, 1fr) / repeat(9, 1fr);
    place-items: center;
    font-size: calc(0.6 * var(--b));
    line-height: 1;
  }

  .square {
    position: relative;
    display: grid;
    place-items: center;
    width: 90%;
    height: 90%;
    border-radius: calc(0.19 * var(--b));
    background: var(--wash, var(--cell));
    transition:
      background 0.2s ease,
      box-shadow 0.2s ease,
      opacity 0.35s ease;
  }

  .square > * {
    grid-area: 1 / 1;
  }

  .match {
    background: var(--wash, var(--same));
  }

  .match[style*='--wash'] {
    box-shadow: inset 0 0 0 calc(0.045 * var(--b)) var(--ink);
  }

  .aimed {
    background: var(--wash, var(--chosen));
    box-shadow: inset 0 0 0 calc((0.034 + 0.02 * var(--focus, 0)) * var(--b)) var(--chosen-rim);
  }

  .aimed[style*='--wash'] {
    box-shadow: inset 0 0 0 calc(0.07 * var(--b)) var(--ink);
  }

  .aside {
    opacity: 0.34;
  }

  .digit {
    transition: color 0.3s ease var(--after);
  }

  .mine {
    color: var(--by, var(--mine));
  }

  .square[style*='--wash'] .mine {
    color: inherit;
  }

  .digit.wrong {
    color: var(--wrong);
  }

  .notes {
    position: absolute;
    inset: 5% 3.5% 4%;
    display: grid;
    grid-template: repeat(3, 1fr) / repeat(3, 1fr);
    place-items: center;
    font-size: max(9px, calc(0.255 * var(--b)));
  }

  .notes span {
    display: grid;
    place-items: center;
    width: 88%;
    height: 94%;
    border-radius: 32%;
    opacity: 0;
    transform: scale(0.3);
    transition:
      opacity 0.2s ease,
      background 0.2s ease,
      transform 0.28s var(--bounce);
  }

  .notes .noted {
    opacity: 0.86;
    transform: none;
  }

  .notes .noted.twin {
    background: var(--same);
    opacity: 1;
  }

  .aimed .notes .noted.twin {
    background: none;
  }

  .digit.ghost {
    opacity: 0.6;
    animation: breathe 1.8s ease-in-out infinite alternate;
  }

  @keyframes breathe {
    from {
      opacity: 0.35;
    }
    to {
      opacity: 0.75;
    }
  }
</style>
