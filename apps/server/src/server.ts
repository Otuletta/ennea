import { createServer as createHttpServer, type IncomingMessage, type Server } from 'node:http';
import { json } from 'node:stream/consumers';

import { WebSocketServer } from 'ws';

import type { RoomRequest } from '@sudoku/model';

import { Connection } from './rooms/connection';
import { InvalidRequest, type Rooms } from './rooms/rooms';

const PATH = '/api/rooms';
const LONGEST_MESSAGE = 4096;
const RENEW_AHEAD = 20_000;

export interface Platform {
  timeLeft: () => number | null;
  keepAlive: (work: Promise<void>) => void;
}

export function createServer(rooms: Rooms, { timeLeft, keepAlive }: Platform): Server {
  const server = createHttpServer(async (request, response) => {
    const { status, body } = await answer(rooms, request);
    response.writeHead(status, { 'content-type': 'application/json' });
    response.end(JSON.stringify(body));
  });

  const sockets = new WebSocketServer({ server, path: PATH, maxPayload: LONGEST_MESSAGE });
  sockets.on('connection', (socket, request) => {
    const connection = new Connection(socket);
    const code = addressOf(request).searchParams.get('code') ?? '';
    keepAlive(rooms.serve(code, connection));
    const left = timeLeft();
    if (left !== null) connection.expireIn(left, Math.min(RENEW_AHEAD, left / 2));
  });
  return server;
}

async function answer(
  rooms: Rooms,
  request: IncomingMessage,
): Promise<{ status: number; body: unknown }> {
  if (addressOf(request).pathname !== PATH) return { status: 404, body: null };
  if (request.method !== 'POST') return { status: 405, body: null };
  if (Number(request.headers['content-length'] ?? Infinity) > LONGEST_MESSAGE) {
    return { status: 413, body: null };
  }
  try {
    const code = await rooms.open((await json(request)) as RoomRequest);
    return { status: 201, body: { code } };
  } catch (error) {
    if (error instanceof InvalidRequest || error instanceof SyntaxError) {
      return { status: 400, body: null };
    }
    console.error(error);
    return { status: 503, body: null };
  }
}

function addressOf({ url }: IncomingMessage): URL {
  return new URL(url ?? '/', 'http://room.server');
}
