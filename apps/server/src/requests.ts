import type { IncomingMessage } from 'node:http';
import { json } from 'node:stream/consumers';

export const LONGEST_MESSAGE = 4096;
export const LONGEST_GAME = 256 * 1024;

export class InvalidRequest extends Error {
  readonly status: number = 400;
}

class RequestTooLong extends InvalidRequest {
  override readonly status = 413;
}

export class NotFound extends InvalidRequest {
  override readonly status = 404;
}

export function addressOf({ url }: IncomingMessage): URL {
  return new URL(url ?? '/', 'http://sudoku.server');
}

export async function readBody(
  request: IncomingMessage,
  longest = LONGEST_MESSAGE,
): Promise<unknown> {
  const length = Number(request.headers['content-length'] ?? Infinity);
  if (length > longest) throw new RequestTooLong('The request is too long');
  try {
    return await json(request);
  } catch (cause) {
    throw new InvalidRequest('The request is not JSON', { cause });
  }
}
