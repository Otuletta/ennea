import { CODE_LENGTH, type Settings } from '@sudoku/model';

import { RoomServer } from './room-server';

export { RoomServer };

type Rooms = DurableObjectNamespace<RoomServer>;

const SOCKET_PATH = new RegExp(`^/api/rooms/([1-9]{${CODE_LENGTH}})/socket$`);
const MOST_ATTEMPTS = 8;

export default {
  async fetch(request, _env, { exports }): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/rooms' && request.method === 'POST')
      return openRoom(request, exports.RoomServer);

    const code = SOCKET_PATH.exec(pathname)?.[1];
    if (code && request.headers.get('Upgrade') === 'websocket') {
      return exports.RoomServer.getByName(code).fetch(request);
    }
    return new Response(null, { status: 404 });
  },
} satisfies ExportedHandler;

async function openRoom(request: Request, rooms: Rooms): Promise<Response> {
  const settings = await request.json<Settings>().catch(() => null);
  if (!settings) return new Response(null, { status: 400 });

  for (let attempt = 0; attempt < MOST_ATTEMPTS; attempt += 1) {
    const code = randomCode();
    const result = await rooms.getByName(code).open(settings);
    if (result === 'invalid') return new Response(null, { status: 400 });
    if (result === 'opened') return Response.json({ code }, { status: 201 });
  }
  return new Response(null, { status: 503 });
}

function randomCode(): string {
  const bytes = crypto.getRandomValues(new Uint32Array(CODE_LENGTH));
  return Array.from(bytes, (byte) => (byte % 9) + 1).join('');
}
