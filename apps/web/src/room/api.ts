import type { RoomRequest } from '@sudoku/model';

export async function openRoom(request: RoomRequest): Promise<string> {
  const response = await fetch('/api/rooms', { method: 'POST', body: JSON.stringify(request) });
  if (!response.ok) throw new Error(`The room could not be opened (${response.status})`);
  const { code } = (await response.json()) as { code: string };
  return code;
}

export function socketUrl(code: string): string {
  const url = new URL(`/api/rooms?code=${code}`, location.href);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.href;
}
