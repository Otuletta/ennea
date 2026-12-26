import { randomUUID } from 'node:crypto';

import { afterAll, beforeAll, expect, test } from 'vitest';

import type { SoloResult, WeekView } from '@sudoku/model';

import { Weeks } from '../src/friends/weeks';
import { Member } from './member';
import { World } from './support';

const DAY = 24 * 60 * 60 * 1000;

let world: World;
let host: string;
let ana: Member;
let leo: Member;

beforeAll(async () => {
  world = await World.create();
  host = await world.instance();
  ana = await Member.byEmail(world, host, 'ana@example.com', 'Ana');
  leo = await Member.byEmail(world, host, 'leo@example.com', 'Leo');
});

afterAll(() => world.close());

async function play(member: Member, results: Partial<SoloResult>[]): Promise<void> {
  const body = results.map((result) => ({
    id: randomUUID(),
    level: 'easy',
    won: true,
    seconds: 300,
    points: 0,
    ...result,
  }));
  expect((await member.call('results', body)).status).toBe(201);
}

const week = async (member: Member) => (await member.call('week')).json() as Promise<WeekView>;

const contenders = ({ table }: WeekView) =>
  table.map(({ name, points, games, isYou }) => ({ name, points, games, isYou }));

test('friends are ranked by the points of the week', async () => {
  await play(ana, [{ points: 900 }, { points: 700 }, { points: 400, won: false }]);
  await play(leo, [{ points: 2_000 }]);
  expect(contenders(await week(ana))).toEqual([
    { name: 'Ana', points: 1_600, games: 2, isYou: true },
  ]);

  await leo.friends({ type: 'ask', number: (await ana.friends()).number });
  expect(contenders(await week(ana))).toHaveLength(1);

  await ana.friends({ type: 'accept', person: (await ana.friends()).people[0]!.id });
  expect(contenders(await week(ana))).toEqual([
    { name: 'Leo', points: 2_000, games: 1, isYou: false },
    { name: 'Ana', points: 1_600, games: 2, isYou: true },
  ]);
  expect(JSON.stringify(await week(leo))).not.toContain('@');
});

test('every monday starts from zero and names who won', async () => {
  const [{ id }] = (await world.database.query<{ id: string }>(
    "SELECT id FROM users WHERE name = 'Ana'",
  )) as [{ id: string }];
  const { endsAt } = await week(ana);
  expect(new Date(endsAt).toUTCString()).toMatch(/^Mon, .* 00:00:00 GMT$/);
  expect(endsAt - Date.now()).toBeLessThanOrEqual(7 * DAY);

  const weeks = new Weeks(world.database);
  const next = await weeks.of(id, endsAt);
  expect(next.endsAt).toBe(endsAt + 7 * DAY);
  expect(next.table.map(({ points }) => points)).toEqual([0, 0]);
  expect(next.last).toEqual({ points: 2_000, winners: [{ name: 'Leo', isYou: false }] });
  expect((await weeks.of(id, endsAt - 1)).last).toBeNull();
  expect((await weeks.of(id, endsAt + 7 * DAY)).last).toBeNull();

  await play(ana, [{ points: 400 }]);
  const { last } = await weeks.of(id, endsAt);
  expect(last!.winners.map(({ name }) => name)).toEqual(['Ana', 'Leo']);
});

test('the week is only for members', async () => {
  expect((await fetch(`http://${host}/api/week`)).status).toBe(401);
});
