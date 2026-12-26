import { Session, type Level } from '../engine';
import { lasting } from '../play/lasting.svelte';
import { Shelf } from '../solo/shelf';
import { SoloGame } from '../solo/solo-game.svelte';
import { today } from './calendar';
import { dailyRecord } from './record.svelte';

const PREFIX = 'sudoku.daily.game.';

export class DailyGame extends SoloGame {
  readonly day: number;
  readonly isLate: boolean;
  readonly streak = $derived.by(() => dailyRecord.streakOn(this.day).length);

  constructor(day: number, session: Session, shelf: Shelf) {
    super(session, shelf);
    this.day = day;
    this.isLate = day < today();
  }

  protected override finish(won: boolean, elapsed: number): void {
    if (won) dailyRecord.add(this.day, this.isLate);
    super.finish(won, elapsed);
  }
}

let current: DailyGame | null = null;

export function dailyGame(day = today()): DailyGame | null {
  if (current?.day === day) return current;
  forgetSolvedBefore(today());
  const shelf = new Shelf(PREFIX + day);
  const saved = shelf.resume();
  if (!saved && dailyRecord.has(day)) return null;
  current = lasting(() => new DailyGame(day, saved ?? Session.daily(day), shelf));
  if (!saved) current.prepare();
  return current;
}

export function levelOn(day: number): Level {
  return Session.daily(day).view().level;
}

export function hasDailyGame(day: number): boolean {
  return current?.day === day || localStorage.getItem(PREFIX + day) !== null;
}

function forgetSolvedBefore(day: number): void {
  for (const key of Object.keys(localStorage)) {
    const kept = key.startsWith(PREFIX) ? Number(key.slice(PREFIX.length)) : day;
    if (kept < day && dailyRecord.has(kept)) localStorage.removeItem(key);
  }
}
