import type { Level } from './board';
import type { Mode } from './room';

export type SignInWay = 'google' | 'apple' | 'email';

export interface Profile {
  name: string;
  email: string;
  isNamed: boolean;
}

export interface AccountView {
  ways: SignInWay[];
  profile: Profile | null;
}

export interface SoloResult {
  id: string;
  level: Level;
  won: boolean;
  seconds: number;
  points: number;
}

export interface RecordView {
  mode: Mode | 'solo';
  level: Level;
  played: number;
  won: number;
  best: number | null;
  points: number | null;
}

export interface SolvedDays {
  onTime: number[];
  late: number[];
}
