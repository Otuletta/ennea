import { existsSync } from 'node:fs';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import type { Duplex } from 'node:stream';
import { fileURLToPath } from 'node:url';

import type { Plugin, PreviewServer, ViteDevServer } from 'vite';

type LocalServer = typeof import('@sudoku/server/src/local');

const PATH = '/api/';
const KEYS = fileURLToPath(new URL('../../../.env', import.meta.url));
const SOURCE = fileURLToPath(import.meta.resolve('@sudoku/server/src/local.ts'));
const BUILT = import.meta.resolve('@sudoku/server/dist/local.js');

export function roomServer(): Plugin {
  if (existsSync(KEYS)) process.loadEnvFile(KEYS);
  return {
    name: 'room-server',
    configureServer: async (vite) => {
      const { createLocalServers } = (await vite.ssrLoadModule(SOURCE)) as LocalServer;
      connect(vite, await createLocalServers());
    },
    configurePreviewServer: async (vite) => {
      const { createLocalServers } = (await import(BUILT)) as LocalServer;
      connect(vite, await createLocalServers());
    },
  };
}

function connect({ middlewares, httpServer }: ViteDevServer | PreviewServer, servers: Server[]) {
  let turn = 0;
  const next = () => servers[(turn += 1) % servers.length]!;
  const isOurs = ({ url }: IncomingMessage) => url?.startsWith(PATH);

  middlewares.use((request: IncomingMessage, response: ServerResponse, pass: () => void) => {
    if (isOurs(request)) next().emit('request', request, response);
    else pass();
  });
  httpServer?.on('upgrade', (request: IncomingMessage, socket: Duplex, head: Buffer) => {
    if (isOurs(request)) next().emit('upgrade', request, socket, head);
  });
}
