import { randomUUID } from 'node:crypto';

import { afterAll, beforeAll, describe, expect, test } from 'vitest';

import type { Access, ChallengeView, Command, Race, RunRequest } from '@sudoku/model';

import { recordingOf } from '../src/rooms/outcome';
import { Replica, type Action } from '../src/rooms/replica';
import { boardOf, FIRST, openIn, playedGame, runOf, SECOND } from './games';
import { Member } from './member';
import { solve } from './solver';
import { World } from './support';

let world: World;
let host: string;

beforeAll(async () => {
  world = await World.create();
  host = await world.instance();
});

afterAll(() => world.close());

function call(path: string, body?: unknown): Promise<Response> {
  return fetch(`http://${host}/api/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function open(request: RunRequest = runOf('Ana')): Promise<string> {
  const response = await call('challenges', request);
  expect(response.status).toBe(201);
  return ((await response.json()) as { code: string }).code;
}

async function look(code: string, run = ''): Promise<ChallengeView> {
  return (await call(`challenges?code=${code}&run=${run}`)).json() as Promise<ChallengeView>;
}

const enter = (code: string, request: RunRequest) => call(`challenges/runs?code=${code}`, request);

const answering = (play: Parameters<typeof playedGame>[0] = {}) =>
  playedGame({ ...play, rules: { hintLimit: 0, ...play.rules } });

describe('challenges', () => {
  test('a solved game becomes a race against its pace', async () => {
    const request = runOf(' Ana ', playedGame({ pace: 3_000, mistakes: 1, isHelped: true }));
    const code = await open(request);
    expect(code).toMatch(/^[1-9]{12}$/);

    const { host: name, race, runs } = await look(code, request.run);
    const cells = openIn(boardOf(FIRST)).length;
    expect(name).toBe('Ana');
    expect(race.puzzle).toEqual({ givens: expect.stringMatching(/^[.0-9]{81}$/), level: 'medium' });
    expect(race.rules).toMatchObject({ mistakeLimit: 3, hintLimit: 1 });
    expect(race.pace).toHaveLength(cells);
    expect(race.elapsed).toBe((cells + 2) * 3_000);
    expect(runs).toEqual([
      {
        name: 'Ana',
        isWon: true,
        isYours: true,
        elapsed: race.elapsed,
        solved: cells,
        mistakes: 1,
        hints: 1,
      },
    ]);
  });

  test('whoever plays it is ranked by time, and those who fail go last', async () => {
    const code = await open(runOf('Ana', playedGame({ pace: 3_000 })));
    const leo = runOf('Leo', answering({ pace: 2_000 }));
    await enter(code, runOf('Mar', answering({ pace: 4_000 })));
    await enter(code, runOf('Noa', answering({ mistakes: 3, solves: 0 })));
    const answer = await enter(code, leo);

    expect(answer.status).toBe(200);
    const { runs } = (await answer.json()) as ChallengeView;
    expect(runs.map(({ name }) => name)).toEqual(['Leo', 'Ana', 'Mar', 'Noa']);
    expect(runs.map(({ isYours }) => isYours)).toEqual([true, false, false, false]);
    expect(runs[3]).toMatchObject({ isWon: false, solved: 0, mistakes: 3 });
    expect((await look(code)).runs.some(({ isYours }) => isYours)).toBe(false);
  });

  test('sending the same run again changes nothing', async () => {
    const code = await open();
    const leo = runOf('Leo', answering());
    await enter(code, leo);
    await enter(code, { ...leo, game: answering({ pace: 1_000 }) });
    const { runs } = await look(code);
    expect(runs).toHaveLength(2);
  });

  test('only the same puzzle with the same rules can enter', async () => {
    const code = await open();
    const refused = [
      playedGame(),
      answering({ givens: SECOND }),
      answering({ rules: { mistakeLimit: null } }),
      answering({ solves: 5 }),
    ];
    for (const game of refused) {
      expect((await enter(code, runOf('Leo', game))).status).toBe(400);
    }
    expect((await look(code)).runs).toHaveLength(1);
  });

  test('a challenge needs a solved game, a name and an identifier', async () => {
    const lost = playedGame({ mistakes: 3, solves: 0 });
    for (const request of [
      null,
      'a game',
      {},
      runOf('Ana', lost),
      runOf('Ana', playedGame({ solves: 5 })),
      runOf('  '),
      { ...runOf('Ana'), run: 'mine' },
      {
        ...runOf('Ana'),
        game: { ...playedGame(), puzzle: { givens: '.'.repeat(81), level: 'easy' } },
      },
    ]) {
      expect((await call('challenges', request)).status).toBe(400);
    }
  });

  test('an unknown challenge is not found', async () => {
    expect((await call('challenges?code=111111111111')).status).toBe(404);
    expect((await enter('111111111111', runOf('Leo'))).status).toBe(404);
  });

  test('a challenge that nobody touches for long is forgotten', async () => {
    const code = await open();
    await world.database.query(
      "UPDATE challenges SET touched_at = now() - interval '61 days' WHERE code = $1",
      [code],
    );
    await open();
    expect((await call(`challenges?code=${code}`)).status).toBe(404);
  });

  test('a game longer than any real one is refused', async () => {
    const game = playedGame();
    const journal = Array.from({ length: 6_000 }, () => game.journal[0]!);
    expect((await call('challenges', runOf('Ana', { ...game, journal }))).status).toBe(413);
  });
});

describe('recorded races', () => {
  const draw = async (level: string) =>
    (await call(`recordings?level=${level}`)).json() as Promise<Race | null>;

  test('a win of a member can be raced by anyone, disguised and without a name', async () => {
    const ana = await Member.byEmail(world, host, 'recorded@example.com');
    expect(await draw('medium')).toBeNull();
    const kept = await ana.call('recordings', playedGame({ isHelped: true }));
    expect(kept.status).toBe(201);

    const race = (await draw('medium'))!;
    expect(Object.keys(race).toSorted()).toEqual(['elapsed', 'pace', 'puzzle', 'rules']);
    expect(race.puzzle.level).toBe('medium');
    expect(race.puzzle.givens.replaceAll('0', '.')).not.toBe(FIRST);
    expect(race.rules.hintLimit).toBe(1);

    const cells = race.pace.map(({ cell }) => cell).toSorted((a, b) => a - b);
    expect(cells).toEqual(openIn(boardOf(race.puzzle.givens)));
    expect(await draw('hard')).toBeNull();
  });

  test('games that nobody could race are not kept', async () => {
    await world.database.query('DELETE FROM recordings');
    const ana = await Member.byEmail(world, host, 'unraced@example.com');
    await ana.call('recordings', playedGame({ pace: 200 }));
    await ana.call('recordings', playedGame({ pace: 400_000 }));
    await ana.call('recordings', playedGame({ mistakes: 3, solves: 0 }));
    expect(await draw('medium')).toBeNull();
  });

  test('only members add recordings, and only of games', async () => {
    expect((await call('recordings', playedGame())).status).toBe(401);
    const ana = await Member.byEmail(world, host, 'prankster@example.com');
    expect((await ana.call('recordings', { id: randomUUID() })).status).toBe(400);
    expect((await call('recordings?level=godlike')).status).toBe(400);
  });

  test('a race between strangers is recorded, one between friends is not', () => {
    expect(recordingOf(finishedRace('world'))).toMatchObject({ isWon: true, hints: 0 });
    expect(recordingOf(finishedRace('invited'))).toBeNull();
  });
});

function finishedRace(access: Access): Replica {
  const replica = new Replica(
    Replica.blank({ mode: 'race', level: 'beginner', powers: false }, access).snapshot,
  );
  let at = 0;
  const act = (action: Action) => replica.apply({ id: randomUUID(), at: (at += 2_000), action });
  const order = (player: number, command: Command) => act({ type: 'command', player, command });

  for (const name of ['Ana', 'Leo']) {
    const arrival = { token: randomUUID(), connection: name, member: null, previous: null };
    act({ type: 'enter', name, ...arrival });
  }
  if (access === 'world') {
    replica.apply({ id: randomUUID(), at: (at = replica.deadline!.at), action: { type: 'tick' } });
  } else {
    order(2, { type: 'setReady', ready: true });
    order(1, { type: 'start' });
  }
  at += 3_000;

  const { stage } = replica.view(1)!;
  if (stage.type !== 'playing') throw new Error('The race did not start');
  const answers = solve(stage.contest.board);
  for (const cell of openIn(stage.contest.board)) {
    order(1, { type: 'place', cell, digit: answers[cell]! });
  }
  return replica;
}
