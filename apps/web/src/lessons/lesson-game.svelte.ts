import { EXERCISES } from '@sudoku/model';

import { account } from '../account/account.svelte';
import { Session, type GameEvent, type Technique } from '../engine';
import { CELLS } from '../play/cells';
import type { Phase } from '../play/play.svelte';
import { SessionGame } from '../play/session-game.svelte';
import { learntLessons } from './learnt.svelte';

export type Verdict = 'shown' | 'proven' | 'strayed' | 'missed';
export type Help = 'example' | 'hint';

export class LessonGame extends SessionGame {
  readonly lesson: Technique;
  #seed = crypto.getRandomValues(new Uint16Array(1))[0]!;

  proven = $state(0);
  help = $state<Help | null>('example');
  verdict = $state<Verdict | null>(null);

  readonly isLearnt = $derived(this.proven >= EXERCISES);

  constructor(lesson: Technique) {
    super();
    this.lesson = lesson;
    this.#present('example');
  }

  next(): void {
    this.#present(null);
  }

  explain(): void {
    this.verdict = null;
    this.undo();
    this.requestHint();
  }

  override requestHint(): void {
    this.help ??= 'hint';
    super.requestHint();
  }

  override followHint(): void {
    super.followHint();
    if (!this.verdict) this.requestHint();
  }

  protected override findPhase(): Phase {
    return this.verdict ? 'over' : super.findPhase();
  }

  protected override react(event: GameEvent): void {
    super.react(event);
    if (event.type === 'mistakeMade') this.verdict = 'missed';
    if (event.type === 'placed' && this.help) this.verdict = 'shown';
    if (event.type === 'scored' && !this.help) {
      this.verdict = event.award.technique === this.lesson ? 'proven' : 'strayed';
      if (this.verdict === 'proven') this.#prove(event.cell);
    }
  }

  #present(help: Help | null): void {
    this.#seed += 1;
    this.verdict = null;
    this.help = help;
    this.take(Session.lesson(this.lesson, this.#seed));
    if (help) this.requestHint();
  }

  #prove(cell: number): void {
    this.light(cell, CELLS);
    this.proven += 1;
    if (!this.isLearnt) return;
    learntLessons.add(this.lesson);
    void account.syncProgress();
  }
}
