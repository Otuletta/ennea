export type Bond = 'friend' | 'asks' | 'asked';
export type Acquaintance = Bond | 'stranger' | 'guest' | 'you';

export interface Person {
  id: string;
  name: string;
  bond: Bond;
  isOnline: boolean;
  isHere: boolean;
  isInvited: boolean;
}

export interface Invitation {
  room: string;
  host: string;
}

export interface FriendsView {
  number: string;
  people: Person[];
  invitations: Invitation[];
}

export type FriendAction =
  | { type: 'ask'; number: string }
  | { type: 'accept'; person: string }
  | { type: 'decline'; person: string }
  | { type: 'remove'; person: string }
  | { type: 'invite'; person: string; room: string }
  | { type: 'dismiss'; room: string };
