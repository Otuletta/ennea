import { randomUUID } from 'node:crypto';
import type { IncomingMessage } from 'node:http';

import type { AccountView, RoomRequest } from '@sudoku/model';

import type { Accounts, Member } from './accounts/accounts';
import type { Dailies } from './accounts/dailies';
import type { Lessons } from './accounts/lessons';
import type { Results } from './accounts/results';
import type { Challenges } from './challenges/challenges';
import { readGame } from './challenges/game';
import type { Recordings } from './challenges/recordings';
import { isLevel, isUuid } from './checks';
import { isRoom } from './friends/action';
import type { Friends } from './friends/friends';
import type { Weeks } from './friends/weeks';
import { addressOf, InvalidRequest, LONGEST_GAME, readBody } from './requests';
import type { Rooms } from './rooms/rooms';

export interface Services {
  rooms: Rooms;
  results: Results;
  dailies: Dailies;
  lessons: Lessons;
  friends: Friends;
  weeks: Weeks;
  challenges: Challenges;
  recordings: Recordings;
  accounts: Accounts | null;
}

export interface Answer {
  status: number;
  body?: unknown;
}

type Handler = (request: IncomingMessage) => Promise<Answer>;
type MemberHandler = (member: Member, request: IncomingMessage) => Promise<Answer>;

export function createApi(services: Services): Handler {
  const { rooms, results, dailies, lessons, friends, weeks, challenges, recordings, accounts } =
    services;
  const whoIs = async (request: IncomingMessage) => (await accounts?.whoIs(request)) ?? null;
  const forMembers =
    (handle: MemberHandler): Handler =>
    async (request) => {
      const member = await whoIs(request);
      return member ? handle(member, request) : { status: 401 };
    };

  const friendsAround = async (member: Member, request: IncomingMessage): Promise<Answer> => {
    const room = addressOf(request).searchParams.get('room');
    return { status: 200, body: await friends.of(member.id, isRoom(room) ? room : null) };
  };

  const routes: Record<string, Record<string, Handler>> = {
    '/api/rooms': {
      GET: async (request) => {
        const code = addressOf(request).searchParams.get('code');
        if (!isRoom(code)) throw new InvalidRequest('This is not the code of a room');
        return { status: 200, body: await rooms.glance(code) };
      },
      POST: async (request) => {
        const code = await rooms.open((await readBody(request)) as RoomRequest);
        return { status: 201, body: { code } };
      },
    },
    '/api/account': {
      GET: async (request) => {
        const member = await whoIs(request);
        const profile = member && {
          name: member.name,
          email: member.email,
          isNamed: member.isNamed,
        };
        return { status: 200, body: { ways: accounts?.ways ?? [], profile } satisfies AccountView };
      },
    },
    '/api/results': {
      GET: forMembers(async ({ id }) => ({ status: 200, body: await results.of(id) })),
      POST: forMembers(async ({ id }, request) => {
        await results.addSolo(id, await readBody(request));
        return { status: 201 };
      }),
    },
    '/api/daily': {
      POST: forMembers(async ({ id }, request) => {
        return { status: 200, body: await dailies.add(id, await readBody(request)) };
      }),
    },
    '/api/lessons': {
      POST: forMembers(async ({ id }, request) => {
        return { status: 200, body: await lessons.add(id, await readBody(request)) };
      }),
    },
    '/api/friends': {
      GET: forMembers(friendsAround),
      POST: forMembers(async (member, request) => {
        await friends.act(member.id, await readBody(request));
        return friendsAround(member, request);
      }),
    },
    '/api/week': {
      GET: forMembers(async ({ id }) => ({ status: 200, body: await weeks.of(id) })),
    },
    '/api/challenges': {
      GET: async (request) => {
        const { code, run } = challengeIn(request);
        return { status: 200, body: await challenges.view(code, run) };
      },
      POST: async (request) => {
        const code = await challenges.open(await readBody(request, LONGEST_GAME));
        return { status: 201, body: { code } };
      },
    },
    '/api/challenges/runs': {
      POST: async (request) => {
        const { code } = challengeIn(request);
        const body = await readBody(request, LONGEST_GAME);
        return { status: 200, body: await challenges.enter(code, body) };
      },
    },
    '/api/recordings': {
      GET: async (request) => {
        const level = addressOf(request).searchParams.get('level');
        if (!isLevel(level)) throw new InvalidRequest('This is not a level');
        return { status: 200, body: await recordings.draw(level) };
      },
      POST: forMembers(async (_member, request) => {
        const recording = readGame(await readBody(request, LONGEST_GAME));
        await recordings.keep(randomUUID(), recording);
        return { status: 201 };
      }),
    },
  };

  return async (request) => {
    const methods = routes[addressOf(request).pathname];
    if (!methods) return { status: 404 };
    const handle = methods[request.method ?? ''];
    if (!handle) return { status: 405 };
    try {
      return await handle(request);
    } catch (error) {
      if (error instanceof InvalidRequest) return { status: error.status };
      console.error(error);
      return { status: 503 };
    }
  };
}

function challengeIn(request: IncomingMessage): { code: string; run: string | null } {
  const { searchParams } = addressOf(request);
  const run = searchParams.get('run');
  return { code: searchParams.get('code') ?? '', run: isUuid(run) ? run : null };
}
