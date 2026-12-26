import { randomUUID } from 'node:crypto';
import { request } from 'node:http';

import { getMigrations } from 'better-auth/db/migration';
import { decodeJwt, decodeProtectedHeader, exportPKCS8, generateKeyPair } from 'jose';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';

import { createAuth } from '../src/accounts/accounts';
import { appleSecret } from '../src/accounts/apple';
import { providersFrom } from '../src/accounts/settings';
import { Member } from './member';
import { solve } from './solver';
import { World } from './support';

let world: World;
let north: string;
let south: string;

beforeAll(async () => {
  world = await World.create();
  [north, south] = await Promise.all([world.instance(), world.instance()]);
});

afterEach(() => vi.unstubAllGlobals());
afterAll(() => world.close());

const soloWin = (seconds: number, points = 1000) => ({
  id: randomUUID(),
  level: 'hard',
  won: true,
  seconds,
  points,
});

describe('signing in by email', () => {
  test('the code opens an account that every instance recognizes', async () => {
    const ana = await Member.byEmail(world, north, 'ana@example.com', '  Ana  ');
    const { profile } = await ana.account();
    expect(profile).toEqual({ name: 'Ana', email: 'ana@example.com', isNamed: false });

    const elsewhere = await fetch(`http://${south}/api/account`, {
      headers: { cookie: ana.cookie },
    });
    expect(await elsewhere.json()).toMatchObject({ profile });
  });

  test('the letter speaks the language of the browser', async () => {
    const languages = { 'es-MX,es;q=0.9,en;q=0.8': 'es', 'en-US,es;q=0.5': 'en', 'ja-JP': 'en' };
    const subjects = { es: 'es tu código de Enneada', en: 'is your Enneada code' } as const;
    for (const [index, [spoken, language]] of Object.entries(languages).entries()) {
      const email = `letter${index}@example.com`;
      await new Member(north, spoken).askForCode(email);
      const { subject } = world.letters.get(email)!;
      expect(subject, spoken).toContain(subjects[language as keyof typeof subjects]);
    }
  });

  test('coming back keeps the same account and name', async () => {
    const first = await Member.byEmail(world, north, 'back@example.com', 'Leo');
    await first.call('results', [soloWin(300)]);
    const second = await Member.byEmail(world, north, 'back@example.com', 'Otro');
    expect((await second.account()).profile?.name).toBe('Leo');
    expect(await second.records()).toHaveLength(1);
  });

  test('the name is asked for until one is chosen', async () => {
    const ana = await Member.byEmail(world, north, 'named@example.com', '');
    expect((await ana.account()).profile).toMatchObject({ name: '', isNamed: false });
    await ana.call('auth/update-user', { name: '   ' });
    expect((await ana.account()).profile).toMatchObject({ name: '', isNamed: false });
    await ana.call('auth/update-user', { name: ' Anita ' });
    expect((await ana.account()).profile).toMatchObject({ name: 'Anita', isNamed: true });

    const again = await Member.byEmail(world, south, 'named@example.com', '');
    expect((await again.account()).profile).toMatchObject({ name: 'Anita', isNamed: true });
  });

  test('the session keeps neither the address nor the browser', async () => {
    await Member.byEmail(world, north, 'traces@example.com');
    const sessions = await world.database.query(
      'SELECT "ipAddress", "userAgent" FROM sessions JOIN users ON users.id = "userId" WHERE email = $1',
      ['traces@example.com'],
    );
    expect(sessions).toEqual([{ ipAddress: null, userAgent: null }]);
  });

  test('a wrong code is refused, and guessing burns the good one', async () => {
    const email = 'guess@example.com';
    const intruder = new Member(north);
    await intruder.askForCode(email);
    const code = world.codes.get(email)!;
    const wrong = code === '111111' ? '222222' : '111111';
    for (let attempt = 0; attempt < 3; attempt += 1) {
      expect((await intruder.enterCode(email, wrong)).ok).toBe(false);
    }
    expect((await intruder.enterCode(email, code)).ok).toBe(false);
    expect((await intruder.account()).profile).toBeNull();
  });

  test('codes are six digits without zeros and are not stored as they are', async () => {
    const email = 'plain@example.com';
    await new Member(north).askForCode(email);
    const code = world.codes.get(email)!;
    expect(code).toMatch(/^[1-9]{6}$/);
    const stored = await world.database.query<{ value: string }>('SELECT value FROM verifications');
    expect(stored.length).toBeGreaterThan(0);
    expect(stored.some(({ value }) => value.includes(code))).toBe(false);
  });

  test('other sites cannot use the session', async () => {
    const ana = await Member.byEmail(world, north, 'origin@example.com');
    const response = await ana.call('auth/sign-out', {}, 'https://evil.example');
    expect(response.status).toBe(403);
    expect((await ana.account()).profile).not.toBeNull();
  });
});

describe('trouble', () => {
  function ask(host: string, path: string, body?: unknown, cookie = ''): Promise<number> {
    const { hostname, port } = new URL(`http://${north}`);
    const headers = { host, origin: `http://${host}`, cookie, 'content-type': 'application/json' };
    const method = body === undefined ? 'GET' : 'POST';
    return new Promise((resolve, reject) => {
      request({ hostname, port, path, method, headers }, (response) => {
        response.resume();
        resolve(response.statusCode!);
      })
        .on('error', reject)
        .end(body === undefined ? undefined : JSON.stringify(body));
    });
  }

  test('an unknown domain cannot sign anybody in, but can still play', async () => {
    const ana = await Member.byEmail(world, north, 'domain@example.com');
    const signOut = await ask('other.example', '/api/auth/sign-out', {}, ana.cookie);
    expect(signOut).toBe(403);
    expect(await ask('other.example', '/api/account', undefined, ana.cookie)).toBe(200);
  });

  test('losing the database is an error for the visitor, not the end of the server', async () => {
    const lost = await World.create();
    const host = await lost.instance();
    const ana = await Member.byEmail(lost, host, 'away@example.com');
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await lost.database.close();

    expect((await ana.call('account')).status).toBe(503);
    expect((await ana.askForCode('away@example.com')).status).toBeGreaterThanOrEqual(500);
    expect((await new Member(host).call('account')).status).toBe(200);
    quiet.mockRestore();
  });
});

describe('signing in with Google', () => {
  async function enterWithGoogle(claims: Record<string, unknown>): Promise<Member> {
    const member = new Member(north);
    const start = await member.call('auth/sign-in/social', {
      provider: 'google',
      callbackURL: '/cuenta',
    });
    const { url } = (await start.json()) as { url: string };
    const { origin, searchParams } = new URL(url);
    expect(origin).toBe('https://accounts.google.com');
    expect(searchParams.get('redirect_uri')).toBe(`http://${north}/api/auth/callback/google`);

    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const token = [encode({ alg: 'RS256' }), encode(claims), 'signature'].join('.');
    const realFetch = fetch;
    vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
      const address = input instanceof Request ? input.url : String(input);
      if (!address.startsWith('https://oauth2.googleapis.com/token')) return realFetch(input, init);
      return Response.json({ access_token: 'access', id_token: token, token_type: 'Bearer' });
    });
    const back = await member.call(
      `auth/callback/google?code=granted&state=${searchParams.get('state')}`,
    );
    expect(back.status).toBe(302);
    expect(back.headers.get('location')).toMatch(/\/cuenta$/);
    return member;
  }

  test('takes the first name and leaves the picture', async () => {
    const eva = await enterWithGoogle({
      sub: 'google-eva',
      email: 'eva@example.com',
      email_verified: true,
      name: 'Eva Ruiz',
      given_name: 'Eva',
      picture: 'https://example.com/eva.png',
    });
    expect((await eva.account()).profile).toEqual({
      name: 'Eva',
      email: 'eva@example.com',
      isNamed: false,
    });
    const [stored] = await world.database.query<{ image: string | null }>(
      "SELECT image FROM users WHERE email = 'eva@example.com'",
    );
    expect(stored!.image).toBeNull();
  });

  test('keeps no key of the Google account, not even when coming back', async () => {
    const claims = { sub: 'google-key', email: 'key@example.com', email_verified: true };
    const enter = () => enterWithGoogle({ ...claims, name: 'Kay' });
    await (await enter()).call('auth/update-user', { name: 'Kaya' });
    expect((await (await enter()).account()).profile).toMatchObject({ name: 'Kaya' });
    const kept = await world.database.query(
      'SELECT "accessToken", "refreshToken", "idToken" FROM accounts WHERE "accountId" = $1',
      ['google-key'],
    );
    expect(kept).toEqual([{ accessToken: null, refreshToken: null, idToken: null }]);
  });

  test('joins the account that already uses the same email', async () => {
    const byEmail = await Member.byEmail(world, north, 'same@example.com', 'Noa');
    await byEmail.call('results', [soloWin(200)]);
    const byGoogle = await enterWithGoogle({
      sub: 'google-noa',
      email: 'same@example.com',
      email_verified: true,
      name: 'Noa García',
      given_name: 'Noa',
    });
    expect(await byGoogle.records()).toHaveLength(1);
  });
});

describe('results', () => {
  test('solo games are added once and summed up', async () => {
    const ana = await Member.byEmail(world, north, 'solo@example.com');
    const fast = soloWin(250);
    expect((await ana.call('results', [fast, soloWin(400, 1800)])).status).toBe(201);
    await ana.call('results', [fast]);
    await ana.call('results', [{ ...soloWin(20, 5000), won: false }]);
    expect(await ana.records()).toEqual([
      { mode: 'solo', level: 'hard', played: 3, won: 2, best: 250, points: 1800 },
    ]);
  });

  test('nonsense and guests are turned away', async () => {
    const ana = await Member.byEmail(world, north, 'nonsense@example.com');
    const nonsense = [
      { ...soloWin(1), level: 'impossible' },
      { ...soloWin(1), seconds: -1 },
      soloWin(1, -10),
      soloWin(1, 1_000_000),
      { ...soloWin(1), id: '481527/0/1' },
      null,
    ];
    for (const result of nonsense) {
      expect((await ana.call('results', [result])).status).toBe(400);
    }
    expect(await ana.records()).toEqual([]);
    expect((await new Member(north).call('results')).status).toBe(401);
    expect((await new Member(north).call('results', [soloWin(1)])).status).toBe(401);
  });

  test('matches count for the members, whether they stay or leave', async () => {
    const [ana, leo] = await Promise.all([
      Member.byEmail(world, north, 'winner@example.com', 'Ana'),
      Member.byEmail(world, south, 'quitter@example.com', 'Leo'),
    ]);
    const code = await world.open(north, {
      settings: { mode: 'race', level: 'beginner', powers: false },
    });
    const first = await world.player(north, code, 'Ana', undefined, ana.cookie);
    const second = await world.player(south, code, 'Leo', undefined, leo.cookie);
    const third = await world.player(south, code, 'Invitada');
    second.command({ type: 'setReady', ready: true });
    third.command({ type: 'setReady', ready: true });
    await first.until(() => first.players.filter(({ ready }) => ready).length === 2);
    first.command({ type: 'start' });
    await first.untilKickoff();

    second.leave();
    const answers = solve(first.contest.board);
    for (const cell of first.openCells) {
      first.command({ type: 'place', cell, digit: answers[cell]! });
    }
    await first.until(() => first.view!.stage.type === 'finished');
    await expect.poll(() => ana.records()).toHaveLength(1);

    const [win] = await ana.records();
    expect(win).toMatchObject({ mode: 'race', level: 'beginner', played: 1, won: 1 });
    expect(win!.best).toBeGreaterThanOrEqual(0);
    expect(win!.points).toBe(first.contest.score.total);
    expect(await leo.records()).toEqual([
      { mode: 'race', level: 'beginner', played: 1, won: 0, best: null, points: null },
    ]);
  });
});

describe('the daily sudoku', () => {
  test('the days solved on every device are put together', async () => {
    const phone = await Member.byEmail(world, north, 'daily@example.com');
    const computer = await Member.byEmail(world, south, 'daily@example.com');
    const other = await Member.byEmail(world, north, 'another@example.com');
    expect((await phone.solve([20_814, 20_812])).onTime).toEqual([20_812, 20_814]);
    const all = { onTime: [20_812, 20_813, 20_814], late: [] };
    expect(await computer.solve([20_813, 20_814, 20_813])).toEqual(all);
    expect(await phone.solve([])).toEqual(all);
    expect(await other.solve([])).toEqual({ onTime: [], late: [] });
  });

  test('a day solved late stays apart unless it was also solved on time', async () => {
    const ana = await Member.byEmail(world, north, 'late@example.com');
    expect(await ana.solve([20_812], [20_810, 20_811])).toEqual({
      onTime: [20_812],
      late: [20_810, 20_811],
    });
    expect(await ana.solve([20_810], [20_812, 20_813])).toEqual({
      onTime: [20_810, 20_812],
      late: [20_811, 20_813],
    });
  });

  test('nonsense and guests are turned away', async () => {
    const ana = await Member.byEmail(world, north, 'days@example.com');
    for (const days of [[1.5], [-1], ['20812'], [null], [1e12], { day: 20_812 }, null]) {
      expect((await ana.call('daily', { onTime: days, late: [] })).status).toBe(400);
      expect((await ana.call('daily', { onTime: [], late: days })).status).toBe(400);
    }
    expect((await ana.call('daily', [20_812])).status).toBe(400);
    expect(await ana.solve([])).toEqual({ onTime: [], late: [] });
    const guest = new Member(north);
    expect((await guest.call('daily', { onTime: [20_812], late: [] })).status).toBe(401);
  });
});

describe('the learning path', () => {
  test('the techniques learnt on every device are put together', async () => {
    const phone = await Member.byEmail(world, north, 'path@example.com');
    const computer = await Member.byEmail(world, south, 'path@example.com');
    const other = await Member.byEmail(world, north, 'pathless@example.com');
    expect(await phone.learn('fullHouse', 'fullHouse')).toEqual(['fullHouse']);
    const all = ['fullHouse', 'hiddenSingleInBlock'];
    expect((await computer.learn('hiddenSingleInBlock', 'fullHouse')).sort()).toEqual(all);
    expect((await phone.learn()).sort()).toEqual(all);
    expect(await other.learn()).toEqual([]);
  });

  test('nonsense and guests are turned away', async () => {
    const ana = await Member.byEmail(world, north, 'nonsense@example.com');
    for (const lessons of [['guessing'], ['jellyfish'], [3], [null], 'fullHouse', {}, null]) {
      expect((await ana.call('lessons', lessons)).status).toBe(400);
    }
    expect(await ana.learn()).toEqual([]);
    expect((await new Member(north).call('lessons', ['fullHouse'])).status).toBe(401);
  });
});

describe('leaving', () => {
  test('signing out closes only this session', async () => {
    const phone = await Member.byEmail(world, north, 'two@example.com');
    const computer = await Member.byEmail(world, south, 'two@example.com');
    await phone.call('auth/sign-out', {});
    expect((await phone.account()).profile).toBeNull();
    expect((await computer.account()).profile).not.toBeNull();
  });

  test('deleting the account leaves nothing behind', async () => {
    const ana = await Member.byEmail(world, north, 'gone@example.com');
    const id = 'SELECT id FROM users WHERE email = $1';
    const [user] = await world.database.query<{ id: string }>(id, ['gone@example.com']);
    await ana.call('results', [soloWin(90)]);
    await ana.solve([20_812]);
    await ana.learn('fullHouse');
    const { cookie } = ana;
    expect((await ana.call('auth/delete-user', {})).ok).toBe(true);

    const again = await fetch(`http://${north}/api/account`, { headers: { cookie } });
    expect(await again.json()).toMatchObject({ profile: null });
    const [left] = await world.database.query<{ traces: number }>(
      `SELECT (
         (SELECT count(*) FROM users WHERE id = $1) +
         (SELECT count(*) FROM sessions WHERE "userId" = $1) +
         (SELECT count(*) FROM accounts WHERE "userId" = $1) +
         (SELECT count(*) FROM results WHERE member = $1) +
         (SELECT count(*) FROM dailies WHERE member = $1) +
         (SELECT count(*) FROM lessons WHERE member = $1)
       )::int AS traces`,
      [user!.id],
    );
    expect(left!.traces).toBe(0);
  });
});

describe('setting up', () => {
  test('the tables are the ones the sign-in library expects', async () => {
    const settings = { ...world.settings, hasLimits: true };
    const { options } = createAuth(world.database, settings, () => undefined);
    const { toBeCreated, toBeAdded } = await getMigrations(options);
    expect([...toBeCreated, ...toBeAdded]).toEqual([]);
  });

  test('Apple gets a secret signed with the key', async () => {
    const { privateKey } = await generateKeyPair('ES256', { extractable: true });
    const { apple } = providersFrom({
      APPLE_CLIENT_ID: 'com.example.sudoku',
      APPLE_TEAM_ID: 'TEAM',
      APPLE_KEY_ID: 'KEY',
      APPLE_PRIVATE_KEY: (await exportPKCS8(privateKey)).replaceAll('\n', '\\n'),
    });
    const secret = await appleSecret(apple!);
    expect(decodeProtectedHeader(secret)).toEqual({ alg: 'ES256', kid: 'KEY' });
    expect(decodeJwt(secret)).toMatchObject({
      iss: 'TEAM',
      sub: 'com.example.sudoku',
      aud: 'https://appleid.apple.com',
    });
  });

  test('only the ways with all their keys are offered', () => {
    expect(providersFrom({ GOOGLE_CLIENT_ID: 'half' })).toEqual({
      google: null,
      apple: null,
      sendMail: null,
    });
  });
});
