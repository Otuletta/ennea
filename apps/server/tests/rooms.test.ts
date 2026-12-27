import { randomUUID } from 'node:crypto';

import { afterAll, beforeAll, describe, expect, test } from 'vitest';

import { CloseCode, type RoomGlance } from '@sudoku/model';

import { solve } from './solver';
import { pause, post, World, type Guest } from './support';

let world: World;
let north: string;
let south: string;

beforeAll(async () => {
  world = await World.create();
  [north, south] = await Promise.all([world.instance(), world.instance()]);
});

afterAll(() => world.close());

describe.concurrent('rooms spread over several instances', () => {
  test('players on different instances see each other', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    await ana.until(() => ana.players.length === 2);

    expect(leo.players.map(({ name }) => name)).toEqual(['Ana', 'Leo']);
    expect([ana.you, leo.you]).toEqual([1, 2]);
  });

  test('whoever has the code sees who is waiting before going in', async () => {
    const code = await world.open(north);
    const glance = async () => fetch(`http://${south}/api/rooms?code=${code}`);
    expect((await glance()).status).toBe(404);
    const ana = await world.player(north, code, 'Ana');
    await ana.until(() => ana.players.length === 1);
    const { players, settings } = (await (await glance()).json()) as RoomGlance;
    expect(players).toEqual([{ name: 'Ana', ready: false, isHost: true }]);
    expect(settings.mode).toBe(ana.view!.roster.settings.mode);
  });

  test('moves made at the same time are all kept, in the same order', async () => {
    const { guests } = await world.start('coop', [north, south, north, south]);
    const [first] = guests;
    const answers = solve(first!.contest.board);
    const cells = first!.openCells;

    cells.forEach((cell, index) => {
      guests[index % guests.length]!.command({ type: 'place', cell, digit: answers[cell]! });
    });
    for (const guest of guests) await guest.until(() => guest.view!.stage.type === 'finished');
    for (const guest of guests) {
      expect(guest.view).toEqual(first!.view);
      expect(guest.contest.teams[0]!.solved.toSorted((a, b) => a - b)).toEqual(cells);
    }
  });

  test('only one player wins a cell that several want', async () => {
    const { guests } = await world.start('conquest', [north, south, north, south]);
    const [first] = guests;
    const answers = solve(first!.contest.board);
    const cells = first!.openCells.slice(0, 10);
    for (const cell of cells) {
      guests.forEach((guest) => guest.command({ type: 'place', cell, digit: answers[cell]! }));
    }
    for (const guest of guests) {
      await guest.until(() => guest.openCells.every((cell) => !cells.includes(cell)));
    }
    const solved = first!.contest.teams.flatMap((team) => team.solved);
    expect(solved.toSorted((a, b) => a - b)).toEqual(cells);
  });

  test('an instance that arrives late rebuilds a long game', async () => {
    const { code, guests } = await world.start('coop', [north, south]);
    const [ana, leo] = guests;
    const [cell] = ana!.openCells;
    for (let round = 0; round < 90; round += 1) {
      const guest = round % 2 ? leo! : ana!;
      guest.command({ type: 'toggleNotes', cells: [cell!], digit: (round % 9) + 1 });
      if (round % 20 === 0) await pause(20);
    }
    await ana!.until(() => ana!.view!.version >= 90);
    const [stored] = await world.database.query<{ version: number }>(
      'SELECT version FROM rooms WHERE code = $1',
      [code],
    );
    expect(stored!.version).toBeGreaterThan(0);

    const east = await world.instance();
    const again = await world.player(east, code, 'Ana', ana!.seat);
    await leo!.until(() => leo!.view!.version === again.view!.version);
    expect(again.contest.board).toEqual(leo!.contest.board);
    expect(again.you).toBe(ana!.you);
  });

  test('what is said on an instance is heard and remembered on the others', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    ana.command({ type: 'say', text: '  ¿Listo?  ' });
    await leo.until(() => leo.events.some(({ type }) => type === 'said'));
    leo.command({ type: 'say', text: 'Listo' });
    await ana.until(() => ana.view!.said === 2);

    const mia = await world.player(south, code, 'Mia');
    expect(mia.view!.said).toBe(2);
    const lines = await mia.chat();
    expect(lines.map(({ name, text }) => [name, text])).toEqual([
      ['Ana', '¿Listo?'],
      ['Leo', 'Listo'],
    ]);
    expect(await ana.chat()).toEqual(lines);
  });

  test('reactions reach everyone and leave no trace', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    await ana.until(() => ana.players.length === 2);
    const before = leo.view!.version;
    ana.command({ type: 'react', reaction: 'fire' });
    for (const guest of [ana, leo]) {
      await guest.until(() => guest.events.some(({ type }) => type === 'reacted'));
      const reaction = guest.events.find(({ type }) => type === 'reacted');
      expect(reaction).toEqual({ type: 'reacted', player: ana.you, reaction: 'fire' });
    }
    expect(leo.view!.version).toBe(before);
    expect(await leo.chat()).toEqual([]);
  });

  test('a flood of reactions is cut down', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    for (let sent = 0; sent < 20; sent += 1) ana.command({ type: 'react', reaction: 'clap' });
    ana.command({ type: 'say', text: 'Ya paro' });
    await leo.until(() => leo.events.some(({ type }) => type === 'said'));
    const heard = leo.events.filter(({ type }) => type === 'reacted').length;
    expect(heard).toBeGreaterThan(0);
    expect(heard).toBeLessThan(10);
  });

  test('a rematch starts once everybody wants it', async () => {
    const { guests } = await world.start('race', [north, south]);
    const [ana, leo] = guests as [Guest, Guest];
    const { board, startsAt } = ana.contest;
    const answers = solve(board);
    for (const cell of ana.openCells) {
      ana.command({ type: 'place', cell, digit: answers[cell]! });
    }
    for (const guest of guests) await guest.until(() => guest.view!.stage.type === 'finished');

    leo.command({ type: 'rematch', wanted: true });
    await ana.until(() => ana.view!.roster.rematch.includes(leo.you));
    expect(ana.view!.stage.type).toBe('finished');
    ana.command({ type: 'rematch', wanted: true });
    for (const guest of guests) {
      await guest.until(() => guest.view!.stage.type === 'playing');
      expect(guest.view!.roster.rematch).toEqual([]);
      expect(guest.contest.startsAt).toBeGreaterThan(startsAt);
      expect(guest.contest.board).not.toEqual(board);
    }
  });

  test('only teammates on other instances see where a player looks', async () => {
    const { guests } = await world.start('coop', [north, south]);
    const [ana, leo] = guests;
    const before = leo!.view!.version;
    ana!.command({ type: 'aim', cell: 40 });
    const hasAim = () =>
      leo!.messages.some(
        (message) =>
          message.type === 'update' && message.events.some((event) => event.type === 'aimed'),
      );
    await leo!.until(hasAim);
    expect(leo!.view!.version).toBe(before);
  });
});

describe.concurrent('seats', () => {
  test('a second connection takes over without the player leaving', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    const again = await world.player(south, code, 'Ana', ana.seat);

    ana.command({ type: 'configure', settings: { mode: 'coop', level: 'hard', powers: false } });
    await leo.until(() => leo.view!.roster.settings.mode === 'coop');
    await ana.until(() => ana.closeCode !== null);
    await pause(6_000);

    expect(ana.closeCode).toBe(CloseCode.seatTaken);
    expect(again.you).toBe(ana.you);
    const presences = leo.messages.flatMap((message) =>
      message.type === 'update'
        ? (message.view?.roster.players.map(({ presence }) => presence) ?? [])
        : [],
    );
    expect(new Set(presences)).toEqual(new Set(['online']));
  });

  test('hopping between instances in the middle of a game loses no move', async () => {
    const { code, guests } = await world.start('race', [north, south]);
    const [ana] = guests as [Guest];
    const answers = solve(ana.contest.board);
    const cells = ana.openCells.slice(0, -1);

    let line = ana;
    for (const [turn, cell] of cells.entries()) {
      if (turn % 4 === 0) {
        await line.until(() => line.view !== null);
        line = await world.guest(turn % 8 === 0 ? south : north, code, ana.seat);
        line.join('Ana');
      }
      line.command({ type: 'place', cell, digit: answers[cell]! });
      await pause(60);
    }
    await line.until(() => line.view !== null && line.openCells.length === 1);
  });

  test('losing the network shows after a while and coming back clears it', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    ana.vanish();
    await leo.until(() => leo.players[0]!.presence === 'offline');
    expect(leo.view!.roster.host).toBe(leo.you);

    const again = await world.player(south, code, 'Ana', ana.seat);
    await leo.until(() => leo.players[0]!.presence === 'online');
    expect(again.you).toBe(ana.you);
  });

  test('a new window takes the seat of the one that was closed', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const open = await world.player(north, code, 'Otra', {
      token: randomUUID(),
      previous: ana.seat.token,
    });
    expect(open.you).not.toBe(ana.you);

    ana.vanish();
    await pause(200);
    const next = { token: randomUUID(), previous: ana.seat.token };
    expect((await world.player(south, code, 'Ana', next)).you).toBe(ana.you);
  });

  test('leaving counts even when the socket closes right away', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    ana.leave();
    await leo.until(() => leo.players.length === 1);
  });

  test('the players of an instance that dies are noticed', async () => {
    const west = await world.instance();
    const code = await world.open(north);
    const ana = await world.player(west, code, 'Ana');
    await world.database.query('UPDATE rooms SET attendance = $2 WHERE code = $1', [code, '{}']);

    const leo = await world.player(south, code, 'Leo');
    await ana.until(() => ana.closeCode !== null);
    expect(ana.closeCode).toBe(1013);
    await leo.until(() => leo.players[0]!.presence === 'offline');
  });

  test('connections are renewed before they expire', async () => {
    const brief = await world.instance(1_500);
    const code = await world.open(brief);
    const ana = await world.player(brief, code, 'Ana');
    await ana.until(() => ana.messages.some(({ type }) => type === 'renew'));
    expect(ana.closeCode).toBeNull();
    await ana.until(() => ana.closeCode !== null);
    expect(ana.closeCode).toBe(1012);
  });
});

describe.concurrent('strangers', () => {
  test('react to each other but cannot write', async () => {
    const settings = { mode: 'race', level: 'hard', powers: false } as const;
    const code = await world.open(north, { access: 'world', settings });
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(south, code, 'Leo');
    ana.command({ type: 'say', text: 'Hola' });
    const reasons = () =>
      ana.messages.flatMap((each) => (each.type === 'rejected' ? [each.rejection.reason] : []));
    await ana.until(() => reasons().length > 0);
    expect(reasons()).toEqual(['invitedOnly']);
    ana.command({ type: 'react', reaction: 'wow' });
    await leo.until(() => leo.events.some(({ type }) => type === 'reacted'));
  });

  const duel = { mode: 'duel', level: 'hard', powers: false } as const;

  test('the same search leads to the same room and starts on its own', async () => {
    const settings = { mode: 'race', level: 'expert', powers: false } as const;
    const first = await world.open(north, { access: 'world', settings });
    const ana = await world.player(north, first, 'Ana');
    const second = await world.open(south, { access: 'world', settings });
    const leo = await world.player(south, second, 'Leo');

    expect(second).toBe(first);
    expect(leo.view!.roster.host).toBeNull();
    await ana.until(() => ana.view!.stage.type === 'playing');
    expect(ana.contest.level).toBe('expert');

    const third = await world.open(south, { access: 'world', settings });
    expect(third).not.toBe(first);
  });

  test('other modes and levels are never mixed', async () => {
    const searches = [
      { mode: 'race', level: 'easy', powers: false },
      { mode: 'race', level: 'master', powers: false },
      { mode: 'lines', level: 'easy', powers: false },
    ] as const;
    const codes = await Promise.all(
      searches.map((settings) => world.open(north, { access: 'world', settings })),
    );
    expect(new Set(codes).size).toBe(searches.length);
  });

  test('duels are filled two by two however many arrive at once', async () => {
    const codes = await Promise.all(
      Array.from({ length: 12 }, (_, index) =>
        world.open(index % 2 ? north : south, { access: 'world', settings: duel }),
      ),
    );
    const sizes = [...Map.groupBy(codes, (code) => code).values()].map(({ length }) => length);
    expect(sizes).toEqual([2, 2, 2, 2, 2, 2]);

    const guests = await Promise.all(
      codes.map((code, index) => world.player(index % 2 ? south : north, code, `P${index}`)),
    );
    for (const guest of guests) await guest.until(() => guest.view!.stage.type === 'playing');
    for (const guest of guests) expect(guest.players).toHaveLength(2);
  });

  test('somebody who gives up leaves the place free', async () => {
    const settings = { mode: 'duel', level: 'medium', powers: false } as const;
    const code = await world.open(north, { access: 'world', settings });
    const ana = await world.player(north, code, 'Ana');
    ana.leave();
    await pause(200);
    const leo = await world.player(
      south,
      await world.open(south, { access: 'world', settings }),
      'Leo',
    );
    expect(leo.players).toHaveLength(1);
    const mia = await world.player(
      north,
      await world.open(north, { access: 'world', settings }),
      'Mia',
    );
    expect(mia.players.map(({ name }) => name)).toEqual(['Leo', 'Mia']);
  });
});

describe.concurrent('nonsense', () => {
  test('an unknown room says so', async () => {
    const guest = await world.guest(north, '111111');
    await guest.until(() => guest.closeCode !== null);
    expect(guest.closeCode).toBe(CloseCode.roomNotFound);
  });

  test.each([
    '{',
    '{"type":"dance"}',
    '{"type":"join","name":"Ana","token":"short","previous":null}',
    'x'.repeat(5_000),
  ])('messages like %.40s end the connection', async (message) => {
    const guest = await world.guest(north, await world.open(north));
    guest.say(message);
    await guest.until(() => guest.closeCode !== null);
    expect([CloseCode.invalidMessage, 1009]).toContain(guest.closeCode);
  });

  test('commands the engine cannot read do not disturb anybody else', async () => {
    const code = await world.open(north);
    const ana = await world.player(north, code, 'Ana');
    const leo = await world.player(north, code, 'Leo');
    ana.say({ type: 'command', command: { type: 'place', cell: 900, digit: 'x' } });
    await ana.until(() => ana.closeCode !== null);
    expect(ana.closeCode).toBe(CloseCode.invalidMessage);
    leo.command({ type: 'setReady', ready: true });
    await leo.until(() => leo.players.some(({ ready }) => ready));
  });

  test('only sensible rooms are opened', async () => {
    const settings = { mode: 'race', level: 'easy', powers: false };
    const requests: [unknown, number][] = [
      ['{', 400],
      [{}, 400],
      ['null', 400],
      [{ access: 'invited', settings: { mode: 'chess', level: 'easy' } }, 400],
      [{ access: 'everyone', settings }, 400],
      [{ access: 'invited', settings, padding: 'x'.repeat(5_000) }, 413],
    ];
    for (const [body, status] of requests) expect((await post(north, body)).status).toBe(status);
    expect((await fetch(`http://${north}/api/rooms`, { method: 'PUT' })).status).toBe(405);
    expect((await fetch(`http://${north}/api/rooms`)).status).toBe(400);
    expect((await fetch(`http://${north}/api/other`)).status).toBe(404);
  });

  test('a seventeenth player does not fit', async () => {
    const code = await world.open(north);
    for (let seat = 0; seat < 16; seat += 1) await world.player(north, code, `P${seat}`);
    const late = await world.guest(south, code);
    late.join('Late');
    await late.until(() => late.messages.length > 0);
    expect(late.messages[0]).toMatchObject({ rejection: { reason: 'roomFull' } });
  });
});
