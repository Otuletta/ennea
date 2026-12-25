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
  | { type: 'recap' };

export type ServerMessage =
  | { type: 'welcome'; you: PlayerId; now: number }
  | { type: 'update'; events: RoomEvent[]; view: RoomView | null; now: number }
  | { type: 'rejected'; rejection: RoomRejection; now: number }
  | { type: 'chat'; lines: ChatLine[] }
  | { type: 'recap'; recap: Recap }
  | { type: 'renew' };

export const CODE_LENGTH = 6;
export const FRIEND_NUMBER_LENGTH = 9;
export const LONGEST_NAME = 20;
export const LONGEST_CHAT_TEXT = 160;

export const CloseCode = {
  left: 4000,
  invalidMessage: 4400,
  roomNotFound: 4404,
  seatTaken: 4409,
} as const;
