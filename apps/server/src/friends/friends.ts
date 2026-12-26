import { randomInt } from 'node:crypto';

import {
  FRIEND_NUMBER_LENGTH,
  type Acquaintance,
  type FriendAction,
  type FriendsView,
  type Invitation,
  type Person,
} from '@sudoku/model';

import { NotFound } from '../requests';
import type { Database } from '../storage/database';
import { readAction } from './action';

const ONLINE = 45;
const INVITATION_LIFE = 10 * 60;
const MOST_ASKED = 100;
const MOST_SHOWN = 200;

export class Friends {
  readonly #database: Database;

  constructor(database: Database) {
    this.#database = database;
  }

  async of(member: string, room: string | null): Promise<FriendsView> {
    if (room) await this.#dismiss(member, room);
    const [number, people, invitations] = await Promise.all([
      this.#checkIn(member, room),
      this.#peopleAround(member, room),
      this.#invitationsTo(member),
    ]);
    return { number, people, invitations };
  }

  async between(member: string, other: string): Promise<Acquaintance> {
    if (member === other) return 'you';
    const [bond] = await this.#database.query<{ as: Acquaintance }>(
      `SELECT CASE
         WHEN state = 'friends' THEN 'friend'
         WHEN asker = $1 THEN 'asked'
         WHEN state = 'asked' THEN 'asks'
         ELSE 'stranger'
       END AS "as"
       FROM friendships
       WHERE (asker = $1 AND asked = $2) OR (asker = $2 AND asked = $1)`,
      [member, other],
    );
    return bond?.as ?? 'stranger';
  }

  async act(member: string, body: unknown): Promise<void> {
    const action = readAction(body);
    switch (action.type) {
      case 'ask':
        return this.#ask(member, action.number);
      case 'accept':
        return this.#answer(member, action.person, 'friends');
      case 'decline':
        return this.#answer(member, action.person, 'declined');
      case 'remove':
        return this.#remove(member, action.person);
      case 'invite':
        return this.#invite(member, action);
      case 'dismiss':
        return this.#dismiss(member, action.room);
    }
  }

  async #checkIn(member: string, room: string | null): Promise<string> {
    for (;;) {
      const [card] = await this.#database.query<{ number: string }>(
        'UPDATE cards SET seen_at = now(), room = $2 WHERE member = $1 RETURNING number',
        [member, room],
      );
      if (card) return card.number;
      await this.#database.query(
        'INSERT INTO cards (member, number) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [member, randomNumber()],
      );
    }
  }

  #peopleAround(member: string, room: string | null): Promise<Person[]> {
    return this.#database.query<Person>(
      `SELECT
         users.id,
         users.name,
         CASE WHEN state = 'friends' THEN 'friend' WHEN asker = $1 THEN 'asked' ELSE 'asks' END
           AS bond,
         state = 'friends' AND here.member IS NOT NULL AS "isOnline",
         state = 'friends' AND COALESCE(here.room = $4, false) AS "isHere",
         state = 'friends' AND invitations.room IS NOT NULL AS "isInvited"
       FROM friendships
       JOIN users ON users.id = CASE WHEN asker = $1 THEN asked ELSE asker END
       LEFT JOIN cards AS here
         ON here.member = users.id AND here.seen_at > now() - make_interval(secs => $2)
       LEFT JOIN invitations
         ON guest = users.id AND invitations.room = $4
         AND sent_at > now() - make_interval(secs => $5)
       WHERE asker = $1 OR (asked = $1 AND state <> 'declined')
       ORDER BY lower(users.name), users.id
       LIMIT $3`,
      [member, ONLINE, MOST_SHOWN, room, INVITATION_LIFE],
    );
  }

  #invitationsTo(member: string): Promise<Invitation[]> {
    return this.#database.query<Invitation>(
      `SELECT room, users.name AS host
       FROM invitations JOIN users ON users.id = host
       WHERE guest = $1 AND sent_at > now() - make_interval(secs => $2)
       ORDER BY sent_at DESC`,
      [member, INVITATION_LIFE],
    );
  }

  async #ask(member: string, number: string): Promise<void> {
    const [other] = await this.#database.query<{ member: string }>(
      'SELECT member FROM cards WHERE number = $1 AND member <> $2',
      [number, member],
    );
    if (!other) throw new NotFound('Nobody has this number');
    await this.askMember(member, other.member);
  }

  async askMember(member: string, other: string): Promise<void> {
    if (member === other) return;
    await this.#answer(member, other, 'friends');
    await this.#database.query(
      `INSERT INTO friendships (asker, asked)
       SELECT $1, $2 WHERE (SELECT count(*) FROM friendships WHERE asker = $1) < $3
       ON CONFLICT DO NOTHING`,
      [member, other, MOST_ASKED],
    );
  }

  async #answer(member: string, asker: string, state: 'friends' | 'declined'): Promise<void> {
    await this.#database.query(
      `UPDATE friendships SET state = $3
       WHERE asker = $2 AND asked = $1 AND state <> 'friends'`,
      [member, asker, state],
    );
  }

  async #remove(member: string, other: string): Promise<void> {
    await this.#database.query(
      `WITH uninvited AS (
         DELETE FROM invitations
         WHERE (guest = $1 AND host = $2) OR (guest = $2 AND host = $1)
       )
       DELETE FROM friendships
       WHERE (asker = $1 AND asked = $2) OR (asker = $2 AND asked = $1)`,
      [member, other],
    );
  }

  async #invite(
    member: string,
    { person, room }: FriendAction & { type: 'invite' },
  ): Promise<void> {
    const sent = await this.#database.query(
      `INSERT INTO invitations (guest, host, room)
       SELECT $2, $1, code FROM rooms, friendships
       WHERE code = $3 AND pool IS NULL AND state = 'friends'
         AND ((asker = $1 AND asked = $2) OR (asker = $2 AND asked = $1))
       ON CONFLICT (guest, room) DO UPDATE SET host = excluded.host, sent_at = now()
       RETURNING room`,
      [member, person, room],
    );
    if (sent.length === 0) throw new NotFound('This friend or this room is gone');
  }

  async #dismiss(member: string, room: string): Promise<void> {
    await this.#database.query('DELETE FROM invitations WHERE guest = $1 AND room = $2', [
      member,
      room,
    ]);
  }
}

function randomNumber(): string {
  return Array.from({ length: FRIEND_NUMBER_LENGTH }, () => randomInt(1, 10)).join('');
}
