import { afterAll, beforeAll, describe, expect, test } from 'vitest';

import type { FriendsView } from '@sudoku/model';

import { Member } from './member';
import { World } from './support';

let world: World;
let north: string;
let south: string;
let count = 0;

beforeAll(async () => {
  world = await World.create();
  [north, south] = await Promise.all([world.instance(), world.instance()]);
});

afterAll(() => world.close());

function enter(name: string, host = north): Promise<Member> {
  count += 1;
  return Member.byEmail(world, host, `${count}@example.com`, name);
}

async function befriend(): Promise<{ ana: Member; leo: Member; anaId: string; leoId: string }> {
  const [ana, leo] = [await enter('Ana'), await enter('Leo', south)];
  await leo.friends({ type: 'ask', number: (await ana.friends()).number });
  const anaId = (await leo.friends()).people[0]!.id;
  const leoId = (await ana.friends()).people[0]!.id;
  await ana.friends({ type: 'accept', person: leoId });
  return { ana, leo, anaId, leoId };
}

const around = async (member: Member, room: string) =>
  (await (await member.call(`friends?room=${room}`)).json()) as FriendsView;
const bonds = ({ people }: FriendsView) => people.map(({ name, bond }) => `${name} ${bond}`);

describe('making friends', () => {
  test('everyone keeps one number of nine digits without zeros', async () => {
    const [ana, leo] = [await enter('Ana'), await enter('Leo')];
    const [first, again] = await Promise.all([ana.friends(), ana.friends()]);
    expect(first.number).toMatch(/^[1-9]{9}$/);
    expect(again.number).toBe(first.number);
    expect((await leo.friends()).number).not.toBe(first.number);
  });

  test('a request has to be accepted, and only names are shown', async () => {
    const [ana, leo] = [await enter('Ana'), await enter('Leo', south)];
    const { number } = await ana.friends();
    const asked = await leo.friends({ type: 'ask', number });
    expect(bonds(asked)).toEqual(['Ana asked']);
    expect(asked.people[0]!.isOnline).toBe(false);

    const received = await ana.friends();
    expect(bonds(received)).toEqual(['Leo asks']);
    expect(JSON.stringify(received)).not.toContain('@');

    const accepted = await ana.friends({ type: 'accept', person: received.people[0]!.id });
    expect(accepted.people).toMatchObject([{ name: 'Leo', bond: 'friend', isOnline: true }]);
    expect(bonds(await leo.friends())).toEqual(['Ana friend']);
  });

  test('asking somebody who already asked makes the friendship', async () => {
    const [ana, leo] = [await enter('Ana'), await enter('Leo')];
    await leo.friends({ type: 'ask', number: (await ana.friends()).number });
    const view = await ana.friends({ type: 'ask', number: (await leo.friends()).number });
    expect(bonds(view)).toEqual(['Leo friend']);
  });

  test('nobody can accept their own request', async () => {
    const [ana, leo] = [await enter('Ana'), await enter('Leo')];
    const { people } = await leo.friends({ type: 'ask', number: (await ana.friends()).number });
    expect(bonds(await leo.friends({ type: 'accept', person: people[0]!.id }))).toEqual([
      'Ana asked',
    ]);
  });

  test('a declined request disappears for good, without telling who asked', async () => {
    const [ana, leo] = [await enter('Ana'), await enter('Leo')];
    const { number } = await ana.friends();
    await leo.friends({ type: 'ask', number });
    const [request] = (await ana.friends()).people;
    expect(bonds(await ana.friends({ type: 'decline', person: request!.id }))).toEqual([]);
    expect(bonds(await leo.friends({ type: 'ask', number }))).toEqual(['Ana asked']);
    expect(bonds(await ana.friends())).toEqual([]);
  });

  test('unknown numbers, the own one and nonsense are refused', async () => {
    const ana = await enter('Ana');
    const { number } = await ana.friends();
    const other = number === '111111111' ? '222222222' : '111111111';
    expect((await ana.call('friends', { type: 'ask', number: other })).status).toBe(404);
    expect((await ana.call('friends', { type: 'ask', number })).status).toBe(404);
    for (const nonsense of [
      { type: 'ask', number: '12' },
      { type: 'toString' },
      { type: 'accept', person: { id: 1 } },
      null,
    ]) {
      expect((await ana.call('friends', nonsense)).status).toBe(400);
    }
    expect((await new Member(north).call('friends')).status).toBe(401);
  });

  test('a removed friend is gone on both sides and can be added again', async () => {
    const { ana, leo, leoId } = await befriend();
    expect(bonds(await ana.friends({ type: 'remove', person: leoId }))).toEqual([]);
    expect(bonds(await leo.friends())).toEqual([]);
    await leo.friends({ type: 'ask', number: (await ana.friends()).number });
    expect(bonds(await ana.friends())).toEqual(['Leo asks']);
  });

  test('a friend who stops looking goes offline', async () => {
    const { ana, leoId } = await befriend();
    await world.database.query(
      `UPDATE cards SET seen_at = now() - interval '1 minute' WHERE member = $1`,
      [leoId],
    );
    expect((await ana.friends()).people).toMatchObject([{ name: 'Leo', isOnline: false }]);
  });

  test('friends in the same room know it, and nobody else learns where they are', async () => {
    const { ana, leo } = await befriend();
    await around(leo, '123456');
    expect((await around(ana, '123456')).people).toMatchObject([{ isHere: true }]);
    const elsewhere = await around(ana, '654321');
    expect(elsewhere.people).toMatchObject([{ isHere: false }]);
    expect(JSON.stringify(elsewhere)).not.toContain('123456');
    expect((await ana.friends()).people).toMatchObject([{ isHere: false }]);
  });

  test('deleting the account leaves no trace among friends', async () => {
    const { ana, leo } = await befriend();
    await leo.call('auth/delete-user', {});
    expect(bonds(await ana.friends())).toEqual([]);
  });
});

describe('inviting friends', () => {
  test('an invitation reaches the friend and leaves when it is answered', async () => {
    const { ana, leo, leoId } = await befriend();
    const room = await world.open(north);
    await ana.friends({ type: 'invite', person: leoId, room });
    await ana.friends({ type: 'invite', person: leoId, room });
    expect((await leo.friends()).invitations).toEqual([{ room, host: 'Ana' }]);
    expect((await leo.friends({ type: 'dismiss', room })).invitations).toEqual([]);
  });

  test('who invites sees it pending until it is answered', async () => {
    const { ana, leo, leoId } = await befriend();
    const room = await world.open(north);
    expect((await around(ana, room)).people).toMatchObject([{ isInvited: false }]);
    await ana.friends({ type: 'invite', person: leoId, room });
    expect((await around(ana, room)).people).toMatchObject([{ isInvited: true, isHere: false }]);
    expect((await around(leo, room)).invitations).toEqual([]);
    expect((await around(ana, room)).people).toMatchObject([{ isInvited: false, isHere: true }]);
  });

  test('only friends can be invited, and only to a private room', async () => {
    const { ana, leoId } = await befriend();
    const stranger = await enter('Mar');
    const invite = async (member: Member, room: string) =>
      (await member.call('friends', { type: 'invite', person: leoId, room })).status;
    const settings = { mode: 'race', level: 'beginner', powers: false } as const;
    const shared = await world.open(north, { access: 'world', settings });
    expect(await invite(stranger, await world.open(north))).toBe(404);
    expect(await invite(ana, shared)).toBe(404);
    expect(await invite(ana, '999999')).toBe(404);
  });

  test('an invitation expires, and ends with the friendship', async () => {
    const { ana, leo, leoId } = await befriend();
    const [late, open] = [await world.open(north), await world.open(north)];
    await ana.friends({ type: 'invite', person: leoId, room: late });
    await world.database.query(
      `UPDATE invitations SET sent_at = now() - interval '1 hour' WHERE room = $1`,
      [late],
    );
    await ana.friends({ type: 'invite', person: leoId, room: open });
    expect((await leo.friends()).invitations).toEqual([{ room: open, host: 'Ana' }]);
    await ana.friends({ type: 'remove', person: leoId });
    expect((await leo.friends()).invitations).toEqual([]);
  });
});
