import { createServer as createHttpServer, type Server, type ServerResponse } from 'node:http';

import { WebSocketServer } from 'ws';

import { createApi, type Answer, type Services } from './api';
import { addressOf, LONGEST_MESSAGE } from './requests';
import { Connection } from './rooms/connection';

const AUTH = '/api/auth/';
const RENEW_AHEAD = 20_000;

export interface Platform {
  timeLeft: () => number | null;
  keepAlive: (work: Promise<void>) => void;
}

export function createServer(services: Services, { timeLeft, keepAlive }: Platform): Server {
  const { rooms, accounts } = services;
  const answer = createApi(services);

  const server = createHttpServer(async (request, response) => {
    if (accounts && addressOf(request).pathname.startsWith(AUTH)) {
      return accounts.handle(request, response).catch((error) => {
        console.error(error);
        reply(response, { status: 503 });
      });
    }
    reply(response, await answer(request));
  });

  const sockets = new WebSocketServer({ server, path: '/api/rooms', maxPayload: LONGEST_MESSAGE });
  sockets.on('connection', (socket, request) => {
    const connection = new Connection(socket);
    const code = addressOf(request).searchParams.get('code') ?? '';
    const identify = async () => (await accounts?.whoIs(request))?.id ?? null;
    keepAlive(rooms.serve(code, connection, identify));
    const left = timeLeft();
    if (left !== null) connection.expireIn(left, Math.min(RENEW_AHEAD, left / 2));
  });
  return server;
}

function reply(response: ServerResponse, { status, body = null }: Answer): void {
  if (response.headersSent) return void response.end();
  response.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  response.end(JSON.stringify(body));
}
