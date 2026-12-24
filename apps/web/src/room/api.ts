import type { Settings } from '@sudoku/model';

export async function openRoom(settings: Settings): Promise<string> {
  const response = await fetch('/api/rooms', { method: 'POST', body: JSON.stringify(settings) });
  if (!response.ok) throw new Error(`The room could not be opened (${response.status})`);
  const { code } = (await response.json()) as { code: string };
  return code;
}

export function socketUrl(code: string): string {
  const url = new URL(`/api/rooms/${code}/socket`, location.href);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.href;
}
