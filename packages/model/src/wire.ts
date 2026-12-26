import type { Acquaintance } from './friends';
import type {
  Access,
  ChatLine,
  Command,
  PlayerId,
  Recap,
  RoomEvent,
  RoomRejection,
  RoomView,
  Settings,
} from './room';

export interface RoomRequest {
  access: Access;
  settings: Settings;
}

export type ClientMessage =
  | { type: 'join'; name: string; token: string; previous: string | null }
  | { type: 'command'; command: Command }
  | { type: 'chat' }
  | { type: 'recap' }
  | SocialMessage;

export type SocialMessage =
  | { type: 'meet'; player: PlayerId }
  | { type: 'befriend'; player: PlayerId }
  | { type: 'report'; player: PlayerId; reason: ReportReason; details: string };

export type ServerMessage =
  | { type: 'welcome'; you: PlayerId; now: number }
  | { type: 'update'; events: RoomEvent[]; view: RoomView | null; now: number }
  | { type: 'rejected'; rejection: RoomRejection; now: number }
  | { type: 'chat'; lines: ChatLine[] }
  | { type: 'recap'; recap: Recap }
  | { type: 'met'; player: PlayerId; as: Acquaintance }
  | { type: 'reported'; player: PlayerId; isSent: boolean }
  | { type: 'renew' };

export const CODE_LENGTH = 6;
export const FRIEND_NUMBER_LENGTH = 9;
export const CHALLENGE_CODE_LENGTH = 12;
export const LONGEST_NAME = 20;
export const LONGEST_CHAT_TEXT = 160;
export const LONGEST_REPORT = 300;

export const REPORT_REASONS = ['abuse', 'name', 'spam', 'cheating', 'other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const CONTACT = 'play.ennea@gmail.com';

export const CloseCode = {
  left: 4000,
  invalidMessage: 4400,
  kicked: 4403,
  roomNotFound: 4404,
  seatTaken: 4409,
} as const;
