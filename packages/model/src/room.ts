import type { Level, Square } from './board';
import type { Progress, Stall, Technique } from './solver';

export type PlayerId = number;
export type TeamId = number;

export type Mode = 'race' | 'duel' | 'conquest' | 'lines' | 'survival' | 'coop';

export type Access = 'invited' | 'world';

export interface Settings {
  mode: Mode;
  level: Level;
}

export interface Player {
  id: PlayerId;
  name: string;
  team: TeamId;
  ready: boolean;
  presence: 'online' | 'offline' | 'gone';
}

export interface Roster {
  access: Access;
  settings: Settings;
  host: PlayerId | null;
  players: Player[];
  departsAt: number | null;
}

export interface TeamView {
  team: TeamId;
  solved: number[];
  points: number;
  mistakes: number;
  forfeited: boolean;
  eliminated: boolean;
}

export interface ContestView {
  level: Level;
  startsAt: number;
  board: Square[];
  teams: TeamView[];
  frozenUntil: number | null;
  rope: number | null;
  blocks: (TeamId | null)[] | null;
  nextCut: number | null;
}

export interface Standing {
  place: number;
  team: TeamId;
  solved: number;
  points: number;
  mistakes: number;
  forfeited: boolean;
}

export type StageView =
  | { type: 'lobby' }
  | { type: 'playing'; contest: ContestView }
  | { type: 'finished'; contest: ContestView; standings: Standing[] };

export interface RoomView {
  version: number;
  roster: Roster;
  stage: StageView;
}

export type Command =
  | { type: 'configure'; settings: Settings }
  | { type: 'switchTeam'; team: TeamId }
  | { type: 'setReady'; ready: boolean }
  | { type: 'start' }
  | { type: 'place'; cell: number; digit: number }
  | { type: 'toggleNotes'; cells: number[]; digit: number }
  | { type: 'aim'; cell: number }
  | { type: 'ping'; cell: number }
  | { type: 'backToLobby' }
  | { type: 'leave' };

export interface Award {
  points: number;
  technique: Technique;
}

export type RoomEvent =
  | { type: 'rosterChanged'; roster: Roster }
  | { type: 'started'; level: Level; givens: string; startsAt: number }
  | {
      type: 'cellSolved';
      player: PlayerId;
      team: TeamId;
      cell: number;
      digit: number | null;
      award: Award | null;
    }
  | { type: 'mistakeMade'; player: PlayerId; frozenUntil: number }
  | { type: 'notesChanged'; player: PlayerId; changes: { cell: number; notes: number[] }[] }
  | { type: 'aimed'; player: PlayerId; cell: number }
  | { type: 'pinged'; player: PlayerId; cell: number }
  | { type: 'blockTaken'; team: TeamId; block: number }
  | { type: 'teamsCut'; teams: TeamId[]; nextCut: number | null }
  | { type: 'finished'; standings: Standing[] };

export interface RoomRejection {
  reason:
    | 'unknownPlayer'
    | 'roomFull'
    | 'hostOnly'
    | 'lobbyOnly'
    | 'notPlaying'
    | 'stillPlaying'
    | 'unknownTeam'
    | 'playersNotReady'
    | 'needsRivals'
    | 'tooEarly'
    | 'frozen'
    | 'eliminated'
    | 'cellTaken'
    | 'nothingToChange';
  until?: number;
}

export interface Solve extends Progress {
  player: PlayerId;
  award: Award | null;
}

export interface TeamRecap {
  team: TeamId;
  solves: Solve[];
  stalls: Stall[];
}

export interface TurningPoint {
  at: number;
  winner: TeamId;
  runnerUp: TeamId;
  decisive: Solve;
  runnerUpNeeded: Technique | null;
}

export interface Recap {
  teams: TeamRecap[];
  turningPoint: TurningPoint | null;
}
