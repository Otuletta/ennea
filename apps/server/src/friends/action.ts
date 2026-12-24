import { CODE_LENGTH, FRIEND_NUMBER_LENGTH, type FriendAction } from '@sudoku/model';

import { InvalidRequest } from '../requests';

const LONGEST_ID = 64;

const isPerson = (value: unknown) =>
  typeof value === 'string' && value.length > 0 && value.length <= LONGEST_ID;
export const isRoom = isCode(CODE_LENGTH);

const FIELDS: Record<FriendAction['type'], Record<string, (value: unknown) => boolean>> = {
  ask: { number: isCode(FRIEND_NUMBER_LENGTH) },
  accept: { person: isPerson },
  decline: { person: isPerson },
  remove: { person: isPerson },
  invite: { person: isPerson, room: isRoom },
  dismiss: { room: isRoom },
};

export function readAction(body: unknown): FriendAction {
  const action = (body ?? {}) as Record<string, unknown>;
  const type = String(action.type);
  const fields = Object.hasOwn(FIELDS, type) ? FIELDS[type as FriendAction['type']] : null;
  if (!fields || !Object.entries(fields).every(([name, isValid]) => isValid(action[name]))) {
    throw new InvalidRequest('This is not something friends do');
  }
  return action as FriendAction;
}

function isCode(length: number) {
  const pattern = new RegExp(`^[1-9]{${length}}$`);
  return (value: unknown): value is string => typeof value === 'string' && pattern.test(value);
}
