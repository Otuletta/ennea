import type { IncomingMessage } from 'node:http';

import type { AccountView, RoomRequest } from '@sudoku/model';

import type { Accounts, Member } from './accounts/accounts';
import type { Dailies } from './accounts/dailies';
import type { Results } from './accounts/results';
import { isRoom } from './friends/action';
import type { Friends } from './friends/friends';
import { addressOf, InvalidRequest, readBody } from './requests';
import type { Rooms } from './rooms/rooms';

export interface Services {
  rooms: Rooms;
  results: Results;
  dailies: Dailies;
  friends: Friends;
  accounts: Accounts | null;
}

export interface Answer {
  status: number;
  body?: unknown;
}

type Handler = (request: IncomingMessage) => Promise<Answer>;
type MemberHandler = (member: Member, request: IncomingMessage) => Promise<Answer>;

export function createApi({ rooms, results, dailies, friends, accounts }: Services): Handler {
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
    '/api/friends': {
      GET: forMembers(friendsAround),
      POST: forMembers(async (member, request) => {
        await friends.act(member.id, await readBody(request));
        return friendsAround(member, request);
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
