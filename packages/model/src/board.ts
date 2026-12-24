export type Level = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert' | 'master';

export type Square =
  | { kind: 'given'; value: number }
  | { kind: 'filled'; value: number }
  | { kind: 'notes'; value: number[] };

export interface Candidate {
  cell: number;
  digit: number;
}

export interface House {
  kind: 'row' | 'column' | 'block';
  index: number;
}
