import type { Level, Square } from './board';
import type { Boost, Hazard, PowersView } from './powers';
import type { Score } from './score';
import type { Award, Progress, Stall, Technique } from './solver';

export type PlayerId = number;
export type TeamId = number;

export type Mode = 'race' | 'sprint' | 'duel' | 'conquest' | 'lines' | 'survival' | 'coop';

export type Access = 'invited' | 'world';

export interface Settings {
  mode: Mode;
  level: Level;
  powers: boolean;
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
  rematch: PlayerId[];
}

export interface RoomGlance {
  settings: Settings;
  players: (Pick<Player, 'name' | 'ready'> & { isHost: boolean })[];
}

export interface ChatLine {
  id: number;
  at: number;
  player: PlayerId;
  name: string;
  text: string;
}

export type Reaction = 'clap' | 'fire' | 'laugh' | 'wow' | 'cry' | 'hurry';

export interface TeamView {
  place: number;
  team: TeamId;
  solved: number[];
  points: number;
  mistakes: number;
  forfeited: boolean;
  eliminated: boolean;
}

export interface MemberView {
  player: PlayerId;
  solved: number[];
  points: number;
}

export interface ContestView {
  level: Level;
  startsAt: number;
  board: Square[];
  score: Score;
  members: MemberView[];
  teams: TeamView[];
  frozenUntil: number | null;
  rope: number | null;
  blocks: (TeamId | null)[] | null;
  nextCut: number | null;
  endsAt: number | null;
  powers: PowersView | null;
}

export interface Standing {
  place: number;
  team: TeamId;
  solved: number;
  points: number;
  bonus: number;
  mistakes: number;
  forfeited: boolean;
  eliminated: boolean;
}

export type StageView =
  | { type: 'lobby' }
  | { type: 'playing'; contest: ContestView }
  | { type: 'finished'; contest: ContestView; standings: Standing[] };

export interface RoomView {
  version: number;
  said: number;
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
  | { type: 'fillNotes' }
  | { type: 'aim'; cell: number }
  | { type: 'ping'; cell: number }
  | { type: 'say'; text: string }
  | { type: 'react'; reaction: Reaction }
  | { type: 'rematch'; wanted: boolean }
  | { type: 'backToLobby' }
  | { type: 'passHost'; player: PlayerId }
  | { type: 'kick'; player: PlayerId }
  | { type: 'usePower'; player?: PlayerId; cell?: number }
  | { type: 'leave' };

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
      by: Boost | null;
    }
  | { type: 'mistakeMade'; player: PlayerId; frozenUntil: number | null }
  | { type: 'notesChanged'; player: PlayerId; changes: { cell: number; notes: number[] }[] }
  | { type: 'aimed'; player: PlayerId; cell: number }
  | { type: 'pinged'; player: PlayerId; cell: number }
  | { type: 'said'; line: ChatLine }
  | { type: 'reacted'; player: PlayerId; reaction: Reaction }
  | { type: 'blockTaken'; team: TeamId; block: number }
  | { type: 'teamsCut'; teams: TeamId[]; nextCut: number | null }
  | { type: 'punished'; player: PlayerId; hazard: Hazard; from: PlayerId | null }
  | { type: 'relieved'; player: PlayerId }
  | { type: 'cellsLost'; player: PlayerId; team: TeamId; cells: number[]; to: 'burn' | 'bomb' }
  | { type: 'powerGained'; player: PlayerId; boost: Boost }
  | { type: 'powerUsed'; player: PlayerId; boost: Boost; target: PlayerId | null }
  | { type: 'powerBlocked'; player: PlayerId; by: 'shield' | 'mirror'; from: PlayerId | null }
  | { type: 'goldenMoved'; cell: number | null }
  | { type: 'goldenTaken'; player: PlayerId; cell: number }
  | { type: 'finished'; standings: Standing[] };

export interface RoomRejection {
  reason:
    | 'unknownPlayer'
    | 'roomFull'
    | 'hostOnly'
    | 'lobbyOnly'
    | 'invitedOnly'
    | 'tooFast'
    | 'notPlaying'
    | 'stillPlaying'
    | 'unknownTeam'
    | 'playersNotReady'
    | 'needsRivals'
    | 'tooEarly'
    | 'tooLate'
    | 'frozen'
    | 'locked'
    | 'noPower'
    | 'wrongTarget'
    | 'eliminated'
    | 'cellTaken'
    | 'nothingToChange';
  until?: number;
}

export interface Solve extends Progress {
  player: PlayerId;
  lostAt?: number;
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
