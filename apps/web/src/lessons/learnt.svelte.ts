import { LESSONS, type Technique } from '@sudoku/model';

import { keepList, keptList } from '../storage/lists';

const KEY = 'sudoku.lessons';
const PENDING_KEY = 'sudoku.lessons.pending';

class LearntLessons {
  #learnt = $state.raw<ReadonlySet<Technique>>(new Set(keptList(KEY)));

  readonly count = $derived(LESSONS.filter((lesson) => this.has(lesson)).length);
  readonly next = $derived(LESSONS.find((lesson) => !this.has(lesson)) ?? null);

  get pending(): Technique[] {
    return keptList(PENDING_KEY) ?? [];
  }

  has(lesson: Technique): boolean {
    return this.#learnt.has(lesson);
  }

  isOpen(lesson: Technique): boolean {
    const before = LESSONS[LESSONS.indexOf(lesson) - 1];
    return !before || this.has(lesson) || this.has(before);
  }

  add(lesson: Technique): void {
    const learnt = keptList<Technique>(KEY) ?? this.#learnt;
    this.#keep([...learnt, lesson], [...this.pending, lesson]);
  }

  adopt(learnt: Technique[], sent: Technique[]): void {
    const pending = this.pending.filter((lesson) => !sent.includes(lesson));
    this.#keep([...learnt, ...pending], pending);
  }

  #keep(learnt: Technique[], pending: Technique[]): void {
    this.#learnt = new Set(learnt);
    keepList(KEY, this.#learnt);
    keepList(PENDING_KEY, new Set(pending));
  }
}

export const learntLessons = new LearntLessons();
