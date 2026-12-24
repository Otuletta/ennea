import type { IncomingMessage } from 'node:http';

import type { AccountView, RoomRequest } from '@sudoku/model';

import type { Accounts, Member } from './accounts/accounts';
import type { Results } from './accounts/results';
import { addressOf, InvalidRequest, readBody } from './requests';
import type { Rooms } from './rooms/rooms';

export interface Services {
  rooms: Rooms;
  results: Results;
  accounts: Accounts | null;
}

export interface Answer {
  status: number;
  body?: unknown;
}

type Handler = (request: IncomingMessage) => Promise<Answer>;
type MemberHandler = (member: Member, request: IncomingMessage) => Promise<Answer>;

export function createApi({ rooms, results, accounts }: Services): Handler {
  const whoIs = async (request: IncomingMessage) => (await accounts?.whoIs(request)) ?? null;
  const forMembers =
    (handle: MemberHandler): Handler =>
    async (request) => {
      const member = await whoIs(request);
      return member ? handle(member, request) : { status: 401 };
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
        const profile = member && { name: member.name, email: member.email };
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
