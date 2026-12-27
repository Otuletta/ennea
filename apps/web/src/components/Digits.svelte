<script lang="ts">
  import { CENTER, DIGITS, columnOf, distance, rowOf, shiftOf } from '../play/cells';
  import type { Play } from '../play/play.svelte';
  import Aim from './Aim.svelte';
  import { dissolve, land } from './transitions';

  const ENTRANCE = 900;
  const ENTRANCE_STEP = 70;
  const RIPPLE_STEP = 16;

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

  const isHollow = $derived(
    aimed !== null && (play.washOf(aimed) !== null || play.wrong.includes(aimed)),
  );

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
          aside: play.lit !== null && !play.lit.has(cell),
          match: matching && !isBlank && play.digit !== null && play.digitAt(cell) === play.digit,
        },
      ]}
      data-square={cell}
      style:--by={play.inkOf(cell)}
      style:--wash={play.washOf(cell)}
      style:left="{shiftOf(columnOf(cell))}%"
      style:top="{shiftOf(rowOf(cell))}%"
      style:--near="{Math.round(distance(cell, play.selected) * RIPPLE_STEP)}ms"
      style:--after="{won ? Math.round(distance(cell, lastPlaced) * 70) : 0}ms"
    >
      {#if square.kind === 'notes' && !isBlank}
        {#if square.value.length > 0}
          <div
            class={['notes', { written: play.writtenAt(cell) !== null }]}
            style:--written="{play.writtenAt(cell) ?? 0}s"
            out:dissolve
          >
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
  <Aim cell={aimed} {isHollow} />
</div>

<style>
  .digits {
    isolation: isolate;
    position: absolute;
    inset: 0;
    display: grid;
    grid-template: repeat(9, 1fr) / repeat(9, 1fr);
    place-items: center;
    font-family: var(--figures);
    font-size: calc(0.66 * var(--b));
    line-height: 1;
  }

  .square {
    position: relative;
    display: grid;
    place-items: center;
    width: 97.4%;
    height: 97.4%;
    border-radius: calc(0.16 * var(--b));
    background: var(--wash, none);
    transition:
      background 0.2s ease,
      box-shadow 0.2s ease,
      opacity 0.35s ease;
  }

  .square > * {
    z-index: 2;
    grid-area: 1 / 1;
  }

  .match {
    background: var(--wash, var(--same));
    transition-delay: var(--near);
  }

  .match .digit:not(.mine) {
    color: var(--same-ink);
  }

  .match[style*='--wash'] {
    box-shadow: inset 0 0 0 max(1.5px, calc(0.05 * var(--b))) var(--fill);
  }

  .aside {
    opacity: 0.34;
  }

  .digit {
    position: relative;
    transition: color 0.25s ease var(--after);
  }

  .mine {
    color: var(--by, var(--mine));
  }

  .aimed:not([style*='--wash']) .digit:not(.wrong) {
    color: var(--chosen-ink);
  }

  .square:has(> .wrong) {
    background: var(--mistake);
  }

  .digit.wrong {
    color: var(--wrong);
    text-decoration: line-through;
    text-decoration-thickness: 0.07em;
  }

  .notes {
    position: absolute;
    inset: 5% 3.5% 4%;
    display: grid;
    grid-template: repeat(3, 1fr) / repeat(3, 1fr);
    place-items: center;
    font-family: 'DM Sans Variable', sans-serif;
    font-size: max(10.5px, calc(0.26 * var(--b)));
    color: var(--soft);
    transition: color 0.25s ease;
  }

  .written {
    animation: write 0.32s var(--bounce) var(--written) backwards;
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

  .aimed .notes {
    color: var(--chosen-ink);
  }

  .aimed .notes .noted.twin {
    background: none;
  }

  .digit.ghost {
    opacity: 0.6;
    animation: breathe 1.8s ease-in-out infinite alternate;
  }

  @keyframes write {
    from {
      opacity: 0;
      transform: scale(0.72);
    }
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
