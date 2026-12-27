import { Session, type Hint, type House } from '../engine';
import { CELLS, CENTER, blockOf, cellsOf, columnOf, distance, rowOf } from '../play/cells';
import type { Phase } from '../play/play.svelte';
import { SessionGame } from '../play/session-game.svelte';

export type RulesStep = 'board' | 'rule' | 'try' | 'notes' | 'help' | 'keys' | 'end';

export const RULES_STEPS: RulesStep[] = ['board', 'rule', 'try', 'notes', 'help', 'keys', 'end'];

const KINDS: House['kind'][] = ['block', 'row', 'column'];
const HOUSES = KINDS.flatMap((kind) =>
  Array.from({ length: 9 }, (_, index): House => ({ kind, index })),
);

export class RulesGame extends SessionGame {
  #seed = crypto.getRandomValues(new Uint16Array(1))[0]!;
  #gap = 0;
  #given = 0;

  step = $state<RulesStep>('board');
  hasMissed = $state(false);
  house = $state.raw<House>(HOUSES[0]!);

  constructor() {
    super();
    this.#present();
  }

  show(step: RulesStep): void {
    if (step === 'try' && this.isSettled(this.#gap)) this.#present();
    this.hasMissed = false;
    this.selected = step === 'rule' ? this.#given : this.#gap;
    this.step = step;
    if (step === 'end') this.#complete();
  }

  override enter(digit: number): void {
    if (this.completed.has(digit)) this.hasMissed = true;
    else super.enter(digit, false);
  }

  protected override findPhase(): Phase {
    if (this.step === 'try' || this.step === 'end') return super.findPhase();
    return this.step === 'rule' ? 'review' : 'over';
  }

  protected override findHint(): Hint | null {
    if (this.step === 'rule') {
      const cell = this.#given;
      const houses: House[] = [
        { kind: 'row', index: rowOf(cell) },
        { kind: 'column', index: columnOf(cell) },
        { kind: 'block', index: blockOf(cell) },
      ];
      return pointAt(houses, cell, this.digitAt(cell)!);
    }
    return this.step === 'try' ? pointAt([this.house], this.#gap, 0) : null;
  }

  protected override findLit(): ReadonlySet<number> | null {
    if (this.hint?.type !== 'deduce') return null;
    return new Set(this.hint.step.evidence.houses.flatMap(cellsOf));
  }

  protected override findGhosts(): ReadonlyMap<number, number> {
    return new Map();
  }

  protected override react(event: Parameters<SessionGame['react']>[0]): void {
    super.react(event);
    if (event.type === 'mistakeMade') this.hasMissed = true;
    if (event.type === 'placed' && event.cell === this.#gap) {
      this.step = 'notes';
      this.apply({ type: 'fillNotes' });
    }
  }

  #complete(): void {
    while (this.session.view().status === 'playing') {
      this.session.apply({ type: 'requestHint' });
      this.session.apply({ type: 'followHint' });
    }
    this.sync();
    this.light(this.#gap, CELLS, true);
  }

  #present(): void {
    this.#seed += 1;
    this.take(Session.lesson('fullHouse', this.#seed));
    const isOpen = (cell: number) => this.digitAt(cell) === null;
    this.house = HOUSES.find((house) => cellsOf(house).filter(isOpen).length === 1)!;
    this.#gap = cellsOf(this.house).find(isOpen)!;
    this.#given = CELLS.filter((cell) => !isOpen(cell)).reduce((closest, cell) =>
      distance(cell, CENTER) < distance(closest, CENTER) ? cell : closest,
    );
  }
}

function pointAt(houses: House[], cell: number, digit: number): Hint {
  return {
    type: 'deduce',
    step: {
      technique: 'fullHouse',
      conclusion: { type: 'place', candidates: { cell, digit } },
      evidence: { houses, candidates: [], links: [] },
    },
  };
}
