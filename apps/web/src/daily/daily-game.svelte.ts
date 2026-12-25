import { Session } from '../engine';
import { lasting } from '../play/lasting.svelte';
import { Shelf } from '../solo/shelf';
import { SoloGame } from '../solo/solo-game.svelte';
import { today } from './calendar';
import { dailyRecord } from './record.svelte';

const KEY = 'sudoku.daily.game';

export class DailyGame extends SoloGame {
  readonly day: number;
  readonly streak = $derived.by(() => dailyRecord.streakUntil(this.day));

  constructor(day: number) {
    const shelf = new Shelf(KEY, day);
    super(shelf.resume() ?? Session.daily(day), shelf);
    this.day = day;
  }

  protected override record(won: boolean, elapsed: number): void {
    super.record(won, elapsed);
    if (won) dailyRecord.add(this.day);
  }
}

let current: DailyGame | null = null;

export function dailyGame(): DailyGame {
  const day = today();
  if (current?.day === day) return current;
  return (current = lasting(() => new DailyGame(day)));
}
