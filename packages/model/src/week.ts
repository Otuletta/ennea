export interface Contender {
  id: string;
  name: string;
  isYou: boolean;
  points: number;
  games: number;
}

export interface WeekView {
  endsAt: number;
  table: Contender[];
  last: { points: number; winners: Pick<Contender, 'name' | 'isYou'>[] } | null;
}
