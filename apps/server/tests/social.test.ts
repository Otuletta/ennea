import { randomUUID } from 'node:crypto';

import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';

import { CloseCode, CONTACT, LONGEST_REPORT, type ServerMessage } from '@sudoku/model';

import { Member } from './member';
import { World, type Guest } from './support';

let world: World;
let north: string;
let south: string;
let count = 0;

beforeAll(async () => {
  world = await World.create();
  [north, south] = await Promise.all([world.instance(), world.instance()]);
});

beforeEach(async () => {
  world.reports.length = 0;
  await world.database.query('DELETE FROM reports');
});

afterAll(() => world.close());

async function enter(name: string, host: string, code: string): Promise<Guest> {
  count += 1;
  const member = await Member.byEmail(world, host, `social-${count}@example.com`, name);
  return world.player(host, code, name, undefined, member.cookie);
}

async function reply<Type extends ServerMessage['type']>(
  guest: Guest,
  type: Type,
  message: unknown,
): Promise<ServerMessage & { type: Type }> {
  const before = guest.messages.length;
  const isReply = (other: ServerMessage): other is ServerMessage & { type: Type } =>
    other.type === type;
  guest.say(message);
  await guest.until(() => guest.messages.slice(before).some(isReply));
  return guest.messages.slice(before).find(isReply)!;
}

const meet = (guest: Guest, player: number) => reply(guest, 'met', { type: 'meet', player });
const befriend = (guest: Guest, player: number) =>
  reply(guest, 'met', { type: 'befriend', player });
const report = (guest: Guest, player: number, details = '', reason = 'abuse') =>
  reply(guest, 'reported', { type: 'report', player, reason, details });

describe('whoever leads the room', () => {
  test('can hand it to somebody on another instance', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    await ana.until(() => ana.players.length === 2);
    ana.command({ type: 'passHost', player: leo.you });
    await leo.until(() => leo.view!.roster.host === leo.you);
    await ana.until(() => ana.view!.roster.host === leo.you);
  });

  test('can kick somebody, who cannot come back', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    await ana.until(() => ana.players.length === 2);
    ana.command({ type: 'kick', player: leo.you });
    await leo.until(() => leo.closeCode !== null);
    expect(leo.closeCode).toBe(CloseCode.kicked);
    expect(ana.players.map(({ name }) => name)).toEqual(['Ana']);

    for (const seat of [leo.seat, { token: randomUUID(), previous: leo.seat.token }]) {
      const again = await world.guest(south, code, seat);
      again.join('Leo');
      await again.until(() => again.closeCode !== null);
      expect(again.closeCode).toBe(CloseCode.kicked);
    }
    await world.player(south, code, 'Mia');
    await ana.until(() => ana.players.length === 2);
  });

  test('can kick an account, whatever browser it uses later', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    count += 1;
    const member = await Member.byEmail(world, south, `social-${count}@example.com`, 'Leo');
    const leo = await world.player(south, code, 'Leo', undefined, member.cookie);
    await ana.until(() => ana.players.length === 2);
    ana.command({ type: 'kick', player: leo.you });
    await leo.until(() => leo.closeCode !== null);

    const again = await world.guest(north, code, undefined, member.cookie);
    again.join('Leo');
    await again.until(() => again.closeCode !== null);
    expect(again.closeCode).toBe(CloseCode.kicked);
  });

  test('is the only one who can do either', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    for (const type of ['kick', 'passHost'] as const) {
      leo.command({ type, player: ana.you });
      const isRejected = () =>
        leo.messages.filter((message) => message.type === 'rejected').length ===
        (type === 'kick' ? 1 : 2);
      await leo.until(isRejected);
    }
    expect(ana.closeCode).toBeNull();
    expect(ana.view!.roster.host).toBe(ana.you);
  });
});

describe('making friends in a room', () => {
  test('takes a request and an answer', async () => {
    const code = await world.open(north);
    const ana = await enter('Ana', north, code);
    const leo = await enter('Leo', south, code);
    await ana.until(() => ana.players.length === 2);

    expect(await meet(ana, leo.you)).toMatchObject({ player: leo.you, as: 'stranger' });
    expect((await befriend(ana, leo.you)).as).toBe('asked');
    expect((await meet(leo, ana.you)).as).toBe('asks');
    expect((await befriend(leo, ana.you)).as).toBe('friend');
    expect((await meet(ana, leo.you)).as).toBe('friend');
  });

  test('needs an account on both sides', async () => {
    const code = await world.open(north);
    const ana = await enter('Ana', north, code);
    const leo = await world.player(south, code, 'Leo');
    await ana.until(() => ana.players.length === 2);
    expect((await befriend(ana, leo.you)).as).toBe('guest');
    expect((await befriend(leo, ana.you)).as).toBe('guest');
    expect((await meet(ana, 99)).as).toBe('guest');
  });

  test('nobody befriends their own account', async () => {
    const code = await world.open(north);
    count += 1;
    const member = await Member.byEmail(world, north, `social-${count}@example.com`, 'Ana');
    const first = await world.player(north, code, 'Ana', undefined, member.cookie);
    const second = await world.player(north, code, 'Ana', undefined, member.cookie);
    expect((await befriend(first, second.you)).as).toBe('you');
    expect((await member.friends()).people).toEqual([]);
  });
});

describe('reports', () => {
  test('reach the mailbox with the reason and what was said', async () => {
    const code = await world.open(north);
    const ana = await enter('Ana', north, code);
    const leo = await world.player(south, code, 'Leo');
    leo.command({ type: 'say', text: 'Qué mal juegas' });
    ana.command({ type: 'say', text: 'Para ya' });
    await ana.until(() => ana.view!.said === 2);

    expect((await report(ana, leo.you, ' No para\nde insultar ')).isSent).toBe(true);
    expect(world.reports).toHaveLength(1);
    const { to, subject, text } = world.reports[0]!;
    expect(to).toBe(CONTACT);
    expect(subject).toBe('Denuncia a Leo: insultos o acoso');
    expect(text).toContain('Lo que cuenta: No para de insultar');
    expect(text).toContain('Denuncia a: Leo (sin cuenta)');
    expect(text).toMatch(/Lo envía: Ana \(cuenta \w+\)/);
    expect(text).toContain(`Sala ${code}, con invitación`);
    expect(text).toContain('- Qué mal juegas');
    expect(text).not.toContain('Para ya');
    expect(text).not.toContain('@');
  });

  test('are sent once, also against strangers', async () => {
    const settings = { mode: 'race', level: 'expert', powers: false } as const;
    const code = await world.open(north, { access: 'world', settings });
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    await ana.until(() => ana.players.length === 2);
    expect((await report(ana, leo.you, '', 'name')).isSent).toBe(true);
    expect((await report(ana, leo.you, '', 'spam')).isSent).toBe(true);
    expect(world.reports).toHaveLength(1);
    expect(world.reports[0]!.text).toContain('entre desconocidos');
  });

  test('can be tried again when the mail fails', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    await ana.until(() => ana.players.length === 2);
    const { deliver } = world;
    world.deliver = () => Promise.reject(new Error('The post is on strike'));
    expect((await report(ana, leo.you)).isSent).toBe(false);
    world.deliver = deliver;
    expect((await report(ana, leo.you)).isSent).toBe(true);
    expect(world.reports).toHaveLength(1);
  });

  test('stop when a room sends too many', async () => {
    const code = await world.open(north);
    const guests = [];
    for (let seat = 0; seat < 12; seat += 1) {
      guests.push(await world.player(north, code, `P${seat}`));
    }
    const [ana, ...others] = guests as [Guest, ...Guest[]];
    await ana.until(() => ana.players.length === 12);
    const answers = [];
    for (const { you } of others) answers.push((await report(ana, you)).isSent);
    expect(answers.filter(Boolean)).toHaveLength(10);
    expect(answers.at(-1)).toBe(false);
  });

  test('need somebody to report and a sensible reason', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    expect((await report(ana, ana.you)).isSent).toBe(false);
    expect((await report(ana, 99)).isSent).toBe(false);
    ana.say({
      type: 'report',
      player: 2,
      reason: 'abuse',
      details: 'x'.repeat(LONGEST_REPORT + 1),
    });
    await ana.until(() => ana.closeCode !== null);
    expect(ana.closeCode).toBe(CloseCode.invalidMessage);
    expect(world.reports).toEqual([]);
  });
});
