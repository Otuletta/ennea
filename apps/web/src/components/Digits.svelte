<script lang="ts">
  import { CENTER, DIGITS, distance } from '../game/cells';
  import { cellsBehind } from '../game/hints';
  import type { Game } from '../game/game.svelte';
  import { dissolve, land } from './transitions';

  const ENTRANCE = 900;
  const ENTRANCE_STEP = 70;

  let { game, inLens = false }: { game: Game; inLens?: boolean } = $props();

  let entering = $state(true);

  const won = $derived(game.view.status === 'won');
  const lastPlaced = $derived(game.waves.at(-1)?.origin ?? game.selected);
  const step = $derived(game.hint?.type === 'deduce' ? game.hint.step : null);
  const suggestion = $derived.by(() => {
    if (game.hint?.type === 'reveal') return game.hint.candidate;
    return step?.conclusion.type === 'place' ? step.conclusion.candidates : null;
  });
  const relevant = $derived(step ? cellsBehind(step, game) : null);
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
    if (game.round === 0) return;
    entering = true;
    const timer = setTimeout(() => (entering = false), ENTRANCE);
    return () => clearTimeout(timer);
  });

  function delayOf(cell: number): number {
    return entering ? distance(cell, CENTER) * ENTRANCE_STEP : 0;
  }
</script>

<div class={['digits', { inLens, won }]} aria-hidden="true">
  {#each game.view.board as square, cell (cell)}
    <div
      class={['square', { aside: relevant !== null && !relevant.has(cell) }]}
      style:--after="{won ? Math.round(distance(cell, lastPlaced) * 70) : 0}ms"
    >
      {#if square.kind === 'notes'}
        {#if square.value.length > 0}
          <div class="notes" out:dissolve>
            {#each DIGITS as digit (digit)}
              <span
                class={{
                  noted: square.value.includes(digit) && !covered.has(cell * 10 + digit),
                  twin: digit === game.digit,
                }}
              >
                {digit}
              </span>
            {/each}
          </div>
        {/if}
        {#if inLens && suggestion?.cell === cell}
          <span class="digit ghost" in:land out:dissolve>{suggestion.digit}</span>
        {/if}
      {:else}
        {#key `${game.round}.${square.value}`}
          <span
            class={[
              'digit',
              {
                mine: square.kind === 'filled',
                twin: square.value === game.digit,
                wrong: game.view.wrong.includes(cell),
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

  .aside {
    opacity: 0.28;
  }

  .digit {
    transition:
      color 0.3s ease var(--after),
      font-weight 0.3s ease var(--after),
      text-shadow 0.3s ease var(--after);
  }

  .mine {
    color: var(--ink);
    font-weight: 500;
    text-shadow: var(--glow);
  }

  .digit.twin,
  .won .digit {
    color: var(--ink);
    font-weight: 650;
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
    color: var(--wrong-lens);
  }

  .inLens .notes {
    font-size: calc(17 * var(--u));
  }

  .inLens .aside {
    opacity: 1;
  }

  .digit.ghost {
    animation: breathe 1.8s ease-in-out infinite alternate;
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
